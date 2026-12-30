import { computeOrderTotals } from "../coupons.ts";
import { newObjectIdHex, randomHex, readBearerToken } from "../crypto.ts";
import {
  mapOrderRow,
  recordActivity,
  sanitizeOrderForClient,
  withD1Retry,
  type OrderRow,
  type ProductRow,
} from "../db.ts";
import { authenticateRequest, authenticateToken } from "./auth.ts";
import { checkRateLimit, clientIp, DELIVERY_HUB, estimateDeliveryMinutes, haversineKm, isValidCoord, jsonResponse, readJsonBody } from "../security.ts";

function canViewFullOrder(
  user: { id: string; email?: string; role?: string } | null,
  order: ReturnType<typeof mapOrderRow>
): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return user.id === order.userId || (Boolean(user.email) && user.email === order.userEmail);
}

async function resolveCatalogProduct(
  item: { productId?: string; name?: string },
  env: Env
): Promise<ProductRow | null> {
  if (item.productId && item.productId !== "prod-item") {
    const byId = await withD1Retry(() =>
      env.DB.prepare("SELECT * FROM products WHERE id = ?")
        .bind(String(item.productId))
        .first<ProductRow>()
    );
    if (byId) return byId;
  }

  if (item.name) {
    const cleanName = String(item.name).trim().slice(0, 100);
    const exact = await withD1Retry(() =>
      env.DB.prepare("SELECT * FROM products WHERE LOWER(name) = LOWER(?) LIMIT 1")
        .bind(cleanName)
        .first<ProductRow>()
    );
    if (exact) return exact;

    const baseName = cleanName
      .replace(/\s*\((?:Select|Saver Pack|Hydro|Organic)\)\s*$/i, "")
      .replace(/\s*#\d+\s*$/i, "")
      .trim();
    if (baseName && baseName !== cleanName) {
      const byBase = await withD1Retry(() =>
        env.DB.prepare("SELECT * FROM products WHERE LOWER(name) = LOWER(?) LIMIT 1")
          .bind(baseName)
          .first<ProductRow>()
      );
      if (byBase) return byBase;
    }
  }

  return null;
}

async function rollbackStockDecrements(
  decrements: Array<{ id: string; qty: number }>,
  nowIso: string,
  env: Env
): Promise<void> {
  if (decrements.length === 0) return;
  try {
    await withD1Retry(() =>
      env.DB.batch(
        decrements.map((d) =>
          env.DB.prepare(
            `UPDATE products
             SET stock = stock + ?, in_stock = 1, updated_at = ?
             WHERE id = ?`
          ).bind(d.qty, nowIso, d.id)
        )
      )
    );
  } catch (err) {
    console.error(
      JSON.stringify({
        message: "stock rollback failed",
        error: err instanceof Error ? err.message : String(err),
        decrements,
      })
    );
  }
}

export async function handleCreateOrder(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const allowed = await checkRateLimit(env.ORDER_LIMITER, `order:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse(
      { success: false, message: "Too many order requests. Please wait a moment and try again." },
      429
    );
  }

  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }
  const body = await readJsonBody<{
    items?: Array<{ productId?: string; name?: string; quantity?: number }>;
    customerName?: string;
    customerPhone?: string;
    deliveryAddress?: string;
    paymentMethod?: string;
    customer?: { name?: string; phone?: string; address?: string };
    dest_lat?: number;
    dest_lng?: number;
    deliveryCoordinates?: { lat?: number; lng?: number };
    couponCode?: string;
    clientOrderKey?: string;
  }>(request);

  const userId = user.id;
  const userEmail = user.email || "";
  const rawKey = request.headers.get("Idempotency-Key") || body?.clientOrderKey || "";
  const clientOrderKey = String(rawKey).trim().slice(0, 80);

  if (clientOrderKey) {
    const existingOrder = await withD1Retry(() =>
      env.DB.prepare("SELECT * FROM orders WHERE user_id = ? AND client_order_key = ? LIMIT 1")
        .bind(userId, clientOrderKey)
        .first<OrderRow>()
    );
    if (existingOrder) {
      return jsonResponse({
        success: true,
        deduplicated: true,
        message: "Order already confirmed!",
        order: mapOrderRow(existingOrder),
      });
    }
  }

  const customerName = body?.customerName || body?.customer?.name;
  const customerPhone = body?.customerPhone || body?.customer?.phone;
  const deliveryAddress = body?.deliveryAddress || body?.customer?.address;

  let pm = String(body?.paymentMethod || "COD").toUpperCase();
  if (pm.includes("CASH") || pm.includes("COD") || pm.includes("DELIVERY")) pm = "COD";
  else if (pm.includes("UPI")) pm = "UPI";
  else if (pm.includes("CARD")) pm = "CARD";
  else if (pm.includes("NET")) pm = "NETBANKING";
  else pm = "COD";

  const items = body?.items;
  if (!items || !Array.isArray(items) || items.length === 0 || items.length > 50) {
    return jsonResponse({ success: false, message: "Order must contain 1 to 50 items" }, 400);
  }

  // Validate destination & coordinates BEFORE touching inventory
  const hasExplicitDest = body?.dest_lat !== undefined || body?.deliveryCoordinates !== undefined;
  const rawDestLat =
    body?.dest_lat !== undefined ? Number(body.dest_lat) : Number(body?.deliveryCoordinates?.lat);
  const rawDestLng =
    body?.dest_lng !== undefined ? Number(body.dest_lng) : Number(body?.deliveryCoordinates?.lng);

  if (hasExplicitDest && !isValidCoord(rawDestLat, rawDestLng)) {
    return jsonResponse({ success: false, message: "Invalid delivery coordinates" }, 400);
  }

  const destCoords = hasExplicitDest ? { lat: rawDestLat, lng: rawDestLng } : { lat: 19.1176, lng: 72.906 };
  const distanceFromHubKm = haversineKm(DELIVERY_HUB.lat, DELIVERY_HUB.lng, destCoords.lat, destCoords.lng);
  if (distanceFromHubKm > DELIVERY_HUB.maxRadiusKm) {
    return jsonResponse(
      {
        success: false,
        message: `Delivery address is ${distanceFromHubKm.toFixed(1)} km away, outside our ${DELIVERY_HUB.maxRadiusKm} km delivery area.`,
      },
      400
    );
  }

  // Resolve all items in parallel (1 round-trip) and aggregate quantities by product ID
  const resolvedProducts = await Promise.all(items.map((item) => resolveCatalogProduct(item, env)));
  const aggregated = new Map<string, { product: ProductRow; qty: number }>();

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const product = resolvedProducts[i];
    if (!product) {
      return jsonResponse(
        { success: false, message: `Item not in catalog: ${item.name || item.productId || "Unknown item"}` },
        400
      );
    }

    const qty = Math.min(20, Math.max(1, Math.floor(Number(item.quantity) || 1)));
    const prev = aggregated.get(product.id);
    if (prev) {
      prev.qty += qty;
    } else {
      aggregated.set(product.id, { product, qty });
    }
  }

  const sanitizedItems: Array<{ name: string; price: number; quantity: number; unit: string; image: string }> = [];
  let computedTotal = 0;

  for (const { product, qty } of aggregated.values()) {
    if (!product.in_stock || product.stock < qty) {
      const available = Math.max(0, Number(product.stock || 0));
      return jsonResponse(
        {
          success: false,
          message:
            available === 0
              ? `${product.name} is currently out of stock.`
              : `Only ${available} left in stock for ${product.name}.`,
        },
        409
      );
    }
    computedTotal += product.price * qty;
    sanitizedItems.push({
      name: product.name,
      price: product.price,
      quantity: qty,
      unit: product.unit || "",
      image: product.image || "",
    });
  }

  const totals = computeOrderTotals(computedTotal, body?.couponCode);
  if (body?.couponCode && !totals.valid) {
    return jsonResponse({ success: false, message: totals.message }, 400);
  }

  const nowIso = new Date().toISOString();
  const stockEntries = Array.from(aggregated.values());
  const decremented: Array<{ id: string; qty: number }> = [];

  // Atomically reserve all item stocks in a single D1 batch round-trip
  if (stockEntries.length > 0) {
    const batchResults = await withD1Retry(() =>
      env.DB.batch(
        stockEntries.map(({ product, qty }) =>
          env.DB.prepare(
            `UPDATE products
             SET stock = stock - ?,
                 in_stock = CASE WHEN stock - ? <= 0 THEN 0 ELSE 1 END,
                 updated_at = ?
             WHERE id = ? AND in_stock = 1 AND stock >= ?`
          ).bind(qty, qty, nowIso, product.id, qty)
        )
      )
    );

    let failedProduct: ProductRow | null = null;
    for (let i = 0; i < stockEntries.length; i++) {
      if (batchResults[i]?.meta?.changes === 1) {
        decremented.push({ id: stockEntries[i].product.id, qty: stockEntries[i].qty });
      } else if (!failedProduct) {
        failedProduct = stockEntries[i].product;
      }
    }

    if (failedProduct) {
      await rollbackStockDecrements(decremented, nowIso, env);
      return jsonResponse(
        {
          success: false,
          message: `${failedProduct.name} just ran out of stock while checking out. Please review your cart.`,
        },
        409
      );
    }
  }

  const id = newObjectIdHex();
  const orderId = `FM-${randomHex(8)}`;
  const cleanCustomerName = String(customerName || (user ? user.name : "Valued Customer")).slice(0, 80);
  const cleanCustomerPhone = String(customerPhone || "").slice(0, 20);
  const cleanDeliveryAddress = String(deliveryAddress || "").slice(0, 300);
  const estimatedMinutes = estimateDeliveryMinutes(distanceFromHubKm);
  const statusTimestamps = { confirmedAt: nowIso };

  try {
    await withD1Retry(() =>
      env.DB.prepare(
        `INSERT INTO orders (
          id, order_id, user_id, user_email, customer_name, customer_phone, delivery_address,
          payment_method, items_json, total_amount, status, status_timestamps_json,
          estimated_delivery_minutes, delivery_lat, delivery_lng, rider_lat, rider_lng,
          rider_telemetry_json, rider_id, rider_email, rider_name, rider_phone, client_order_key, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, '', '', 'Rahul Verma', '+91 98251 44320', ?, ?, ?)`
      )
        .bind(
          id,
          orderId,
          userId,
          userEmail,
          cleanCustomerName,
          cleanCustomerPhone,
          cleanDeliveryAddress,
          pm,
          JSON.stringify(sanitizedItems),
          totals.totalAmount,
          "Confirmed",
          JSON.stringify(statusTimestamps),
          estimatedMinutes,
          destCoords.lat,
          destCoords.lng,
          DELIVERY_HUB.lat,
          DELIVERY_HUB.lng,
          clientOrderKey || null,
          nowIso,
          nowIso
        )
        .run()
    );
  } catch (err) {
    await rollbackStockDecrements(decremented, nowIso, env);
    const msg = err instanceof Error ? err.message : String(err);
    if (clientOrderKey && msg.toLowerCase().includes("unique constraint")) {
      const existingOrder = await withD1Retry(() =>
        env.DB.prepare("SELECT * FROM orders WHERE user_id = ? AND client_order_key = ? LIMIT 1")
          .bind(userId, clientOrderKey)
          .first<OrderRow>()
      );
      if (existingOrder) {
        return jsonResponse({
          success: true,
          deduplicated: true,
          message: "Order already confirmed!",
          order: mapOrderRow(existingOrder),
        });
      }
    }
    throw err;
  }

  ctx.waitUntil(
    recordActivity(
      request,
      env,
      "ORDER_PLACED",
      { orderId, totalAmount: totals.totalAmount, itemCount: sanitizedItems.length },
      user
    )
  );

  const mappedOrder = {
    _id: id,
    id,
    orderId,
    userId,
    userEmail,
    customerName: cleanCustomerName,
    customerPhone: cleanCustomerPhone,
    deliveryAddress: cleanDeliveryAddress,
    paymentMethod: pm,
    items: sanitizedItems,
    totalAmount: totals.totalAmount,
    status: "Confirmed",
    statusTimestamps,
    estimatedDeliveryMinutes: estimatedMinutes,
    deliveryCoordinates: destCoords,
    dest_lat: destCoords.lat,
    dest_lng: destCoords.lng,
    riderCoordinates: { lat: DELIVERY_HUB.lat, lng: DELIVERY_HUB.lng },
    riderTelemetry: null,
    riderId: "",
    riderEmail: "",
    riderName: "Rahul Verma",
    riderPhone: "+91 98251 44320",
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return jsonResponse(
    {
      success: true,
      message: "Order placed and saved to Cloudflare D1 successfully!",
      pricing: totals,
      order: mappedOrder,
    },
    201
  );
}

export async function handleGetUserOrders(request: Request, env: Env): Promise<Response> {
  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const res = await withD1Retry(() =>
    env.DB.prepare(
      `SELECT * FROM orders WHERE user_id = ? OR user_email = ? ORDER BY created_at DESC LIMIT 30`
    )
      .bind(user.id, user.email || "")
      .all<OrderRow>()
  );

  const orders = (res.results || []).map(mapOrderRow);
  return jsonResponse({ success: true, count: orders.length, orders });
}

export async function handleGetOrderById(orderId: string, request: Request, env: Env): Promise<Response> {
  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const row = await withD1Retry(() =>
    env.DB.prepare("SELECT * FROM orders WHERE order_id = ?").bind(orderId).first<OrderRow>()
  );
  if (!row) {
    return jsonResponse({ success: false, message: "Order not found" }, 404);
  }

  const mapped = mapOrderRow(row);
  if (!canViewFullOrder(user, mapped)) {
    return jsonResponse({ success: false, message: "Forbidden: You can only view your own order" }, 403);
  }

  return jsonResponse({ success: true, order: sanitizeOrderForClient(mapped, true) });
}

export async function handleUpdateRiderLocation(
  orderId: string,
  request: Request,
  env: Env
): Promise<Response> {
  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const body = await readJsonBody<{
    lat?: number;
    lng?: number;
    speed?: number;
    heading?: number;
    accuracy?: number;
  }>(request);

  const lat = Number(body?.lat);
  const lng = Number(body?.lng);
  const speed = Number.isFinite(Number(body?.speed)) ? Math.max(0, Number(body?.speed)) : 0;
  const heading = Number.isFinite(Number(body?.heading)) ? Number(body?.heading) : 0;
  const accuracy = Number.isFinite(Number(body?.accuracy)) ? Number(body?.accuracy) : 0;

  if (!isValidCoord(lat, lng)) {
    return jsonResponse({ success: false, message: "Invalid GPS coordinates" }, 400);
  }
  if (accuracy > 100) {
    return jsonResponse({ success: false, message: "GPS accuracy > 100m ignored" }, 400);
  }

  const row = await withD1Retry(() =>
    env.DB.prepare("SELECT * FROM orders WHERE order_id = ?").bind(orderId).first<OrderRow>()
  );
  if (!row) {
    return jsonResponse({ success: false, message: "Order not found" }, 404);
  }

  const isAdmin = user.role === "admin";
  const isAssignedRider =
    (row.rider_id && row.rider_id === user.id) ||
    (row.rider_email && user.email && row.rider_email === user.email) ||
    (!row.rider_id && user.role === "rider");

  if (!isAdmin && !isAssignedRider) {
    return jsonResponse({ success: false, message: "Forbidden: Rider is not assigned to this order" }, 403);
  }

  if (row.status === "Delivered" || row.status === "Cancelled") {
    return jsonResponse({ success: false, message: "Order is already closed" }, 400);
  }

  const mapped = mapOrderRow(row);
  const now = new Date();
  const prevTelemetry = mapped.riderTelemetry as
    | { lat?: number; lng?: number; timestamp?: string }
    | null;
  if (
    prevTelemetry?.timestamp &&
    isValidCoord(Number(prevTelemetry.lat), Number(prevTelemetry.lng))
  ) {
    const jumpKm = haversineKm(Number(prevTelemetry.lat), Number(prevTelemetry.lng), lat, lng);
    const elapsedHours = Math.max(
      1 / 3600,
      (now.getTime() - new Date(prevTelemetry.timestamp).getTime()) / 3600000
    );
    const impliedSpeedKmh = jumpKm / elapsedHours;
    if (jumpKm > 0.2 && impliedSpeedKmh > 120) {
      return jsonResponse(
        {
          success: false,
          message: `Impossible GPS jump rejected (${jumpKm.toFixed(2)} km at ${Math.round(impliedSpeedKmh)} km/h)`,
        },
        422
      );
    }
  }

  const nowIso = now.toISOString();
  const telemetry = { lat, lng, speed, heading, accuracy, timestamp: nowIso };
  let nextStatus = row.status;
  const timestamps = { ...(mapped.statusTimestamps || {}) };

  if (isValidCoord(row.delivery_lat, row.delivery_lng)) {
    const distKm = haversineKm(lat, lng, row.delivery_lat, row.delivery_lng);
    if (distKm <= 0.05 && nextStatus === "Out for Delivery") {
      nextStatus = "Arrived";
      timestamps.arrivedAt = nowIso;
    }
  }

  await withD1Retry(() =>
    env.DB.prepare(
      `UPDATE orders
       SET rider_lat = ?, rider_lng = ?, rider_telemetry_json = ?, status = ?, status_timestamps_json = ?, updated_at = ?
       WHERE order_id = ?`
    )
      .bind(lat, lng, JSON.stringify(telemetry), nextStatus, JSON.stringify(timestamps), nowIso, orderId)
      .run()
  );

  return jsonResponse({ success: true, riderTelemetry: telemetry });
}

export async function handleOrderStream(orderId: string, request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const headerToken = readBearerToken(request);
  const queryToken = String(url.searchParams.get("token") || "").trim();
  const user = await authenticateToken(headerToken || queryToken, env);

  if (!user) {
    return jsonResponse(
      { success: false, message: "Authentication required to subscribe to order updates" },
      401
    );
  }

  const row = await withD1Retry(() =>
    env.DB.prepare("SELECT * FROM orders WHERE order_id = ?").bind(orderId).first<OrderRow>()
  );
  if (!row) {
    return jsonResponse({ success: false, message: "Order not found" }, 404);
  }

  const mapped = mapOrderRow(row);
  if (!canViewFullOrder(user, mapped)) {
    return jsonResponse(
      { success: false, message: "Forbidden: You can only subscribe to your own order" },
      403
    );
  }

  const initialPayload = {
    orderId: mapped.orderId,
    status: mapped.status,
    statusTimestamps: mapped.statusTimestamps || { confirmedAt: mapped.createdAt },
    estimatedDeliveryMinutes: mapped.estimatedDeliveryMinutes,
    riderCoordinates: mapped.status === "Out for Delivery" ? mapped.riderCoordinates : null,
    riderTelemetry: mapped.status === "Out for Delivery" ? mapped.riderTelemetry : null,
    deliveryCoordinates: mapped.deliveryCoordinates,
    updatedAt: mapped.updatedAt,
  };

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode(`retry: 5000\nevent: location\ndata: ${JSON.stringify(initialPayload)}\n\n`));
      for (let i = 0; i < 2; i++) {
        await new Promise((resolve) => setTimeout(resolve, 6000));
        try {
          const fresh = await env.DB.prepare("SELECT * FROM orders WHERE order_id = ?")
            .bind(orderId)
            .first<OrderRow>();
          if (fresh) {
            const m = mapOrderRow(fresh);
            const payload = {
              orderId: m.orderId,
              status: m.status,
              statusTimestamps: m.statusTimestamps,
              estimatedDeliveryMinutes: m.estimatedDeliveryMinutes,
              riderCoordinates: m.status === "Out for Delivery" ? m.riderCoordinates : null,
              riderTelemetry: m.status === "Out for Delivery" ? m.riderTelemetry : null,
              deliveryCoordinates: m.deliveryCoordinates,
              updatedAt: m.updatedAt,
            };
            controller.enqueue(encoder.encode(`event: location\ndata: ${JSON.stringify(payload)}\n\n`));
          }
        } catch {
          break;
        }
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function handleGeocode(request: Request, env: Env): Promise<Response> {
  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }
  const allowed = await checkRateLimit(env.ORDER_LIMITER, `geo:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse({ success: false, message: "Too many geocoding requests. Please slow down." }, 429);
  }
  const url = new URL(request.url);
  const q = String(url.searchParams.get("q") || "").trim().slice(0, 200);
  if (!q) {
    return jsonResponse({ success: false, message: "Address query is required" }, 400);
  }

  try {
    const target = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(q)}`;
    const response = await fetch(target, { headers: { "User-Agent": "FreshMart-Delivery/1.0" } });
    if (!response.ok) {
      return jsonResponse({ success: false, message: "Geocoding service unavailable" }, 502);
    }
    const results = (await response.json()) as Array<{ lat: string; lon: string; display_name: string }>;
    if (!Array.isArray(results) || results.length === 0) {
      return jsonResponse(
        { success: false, message: "Could not find that address. Try adding city or PIN code." },
        404
      );
    }
    const lat = Number(results[0].lat);
    const lng = Number(results[0].lon);
    const distanceKm = haversineKm(DELIVERY_HUB.lat, DELIVERY_HUB.lng, lat, lng);
    return jsonResponse({
      success: true,
      lat,
      lng,
      displayName: results[0].display_name,
      distanceKm: Number(distanceKm.toFixed(2)),
      estimatedDeliveryMinutes: estimateDeliveryMinutes(distanceKm),
      inDeliveryArea: distanceKm <= DELIVERY_HUB.maxRadiusKm,
      maxRadiusKm: DELIVERY_HUB.maxRadiusKm,
    });
  } catch {
    return jsonResponse({ success: false, message: "Failed to geocode address" }, 502);
  }
}

export async function handleRoutePath(request: Request, env: Env): Promise<Response> {
  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }
  const allowed = await checkRateLimit(env.ORDER_LIMITER, `route:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse({ success: false, message: "Too many routing requests. Please slow down." }, 429);
  }
  const url = new URL(request.url);
  const fromLat = Number(url.searchParams.get("fromLat"));
  const fromLng = Number(url.searchParams.get("fromLng"));
  const toLat = Number(url.searchParams.get("toLat"));
  const toLng = Number(url.searchParams.get("toLng"));

  if (!isValidCoord(fromLat, fromLng) || !isValidCoord(toLat, toLng)) {
    return jsonResponse({ success: false, message: "Invalid route coordinates" }, 400);
  }

  try {
    const target = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    const response = await fetch(target);
    if (!response.ok) throw new Error("OSRM unavailable");
    const data = (await response.json()) as {
      routes?: Array<{ distance: number; duration: number; geometry?: { coordinates?: [number, number][] } }>;
    };
    const route = data?.routes?.[0];
    if (!route) throw new Error("No route found");

    const coordinates = Array.isArray(route.geometry?.coordinates)
      ? route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
      : [
          [fromLat, fromLng],
          [toLat, toLng],
        ];

    return jsonResponse({
      success: true,
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      durationMinutes: Math.max(1, Math.ceil(route.duration / 60)),
      coordinates,
    });
  } catch {
    const distanceKm = Number(haversineKm(fromLat, fromLng, toLat, toLng).toFixed(2));
    return jsonResponse({
      success: true,
      fallback: true,
      distanceKm,
      durationMinutes: Math.max(1, Math.ceil((distanceKm / 22) * 60)),
      coordinates: [
        [fromLat, fromLng],
        [toLat, toLng],
      ],
    });
  }
}

export async function handleValidateCoupon(request: Request, env: Env): Promise<Response> {
  const allowed = await checkRateLimit(env.AUTH_LIMITER, `coupon:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse({ success: false, message: "Too many coupon checks. Please slow down." }, 429);
  }
  const body = await readJsonBody<{ code?: string; subtotal?: number }>(request);
  const result = computeOrderTotals(Number(body?.subtotal) || 0, body?.code);
  return jsonResponse({ success: result.valid, ...result }, result.valid ? 200 : 400);
}
