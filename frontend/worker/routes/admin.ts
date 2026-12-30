import { blindIndex, newObjectIdHex } from "../crypto.ts";
import {
  mapOrderRow,
  mapProductRow,
  recordActivity,
  safeJsonParse,
  toSafeUserObject,
  withD1Retry,
  type ActivityRow,
  type OrderRow,
  type ProductRow,
  type UserRow,
} from "../db.ts";
import { requireAdminUser } from "./auth.ts";
import { jsonResponse, readJsonBody } from "../security.ts";

const VALID_PRODUCT_CATEGORIES = new Set([
  "vegetable",
  "fruit",
  "dairy",
  "drinks",
  "snack",
  "dessert",
]);

function normalizeSafeImageUrl(raw: unknown): string | null {
  if (raw === undefined || raw === null) return "/image/placeholder-product.svg";
  const trimmed = String(raw).trim();
  if (!trimmed) return "/image/placeholder-product.svg";
  if (/^(?:javascript|vbscript|data):/i.test(trimmed)) return null;
  if (trimmed.startsWith("/")) return trimmed.slice(0, 300);
  if (trimmed.startsWith("image/")) return `/${trimmed}`.slice(0, 300);
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 300);
  return null;
}
const VALID_STATUSES = new Set([
  "Confirmed",
  "Packing",
  "Out for Delivery",
  "Arrived",
  "Delivered",
  "Cancelled",
]);

const STATUS_TS_KEY: Record<string, string> = {
  Confirmed: "confirmedAt",
  Packing: "packedAt",
  "Out for Delivery": "outForDeliveryAt",
  Arrived: "arrivedAt",
  Delivered: "deliveredAt",
  Cancelled: "cancelledAt",
};

export async function handleAdminDashboard(request: Request, env: Env): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const [orderCountRow, userCountRow, productCountRow, revenueRow, recentOrdersRes, usersRes] =
    await withD1Retry(() =>
      Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS count FROM orders").first<{ count: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM users").first<{ count: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM products").first<{ count: number }>(),
        env.DB.prepare("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders").first<{ total: number }>(),
        env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 15").all<OrderRow>(),
        env.DB.prepare(
          "SELECT id, name, email, email_hash, '' AS password, phone, address, role, created_at, updated_at FROM users ORDER BY created_at DESC LIMIT 15"
        ).all<UserRow>(),
      ])
    );

  const users = await Promise.all((usersRes.results || []).map((u) => toSafeUserObject(u, env)));

  return jsonResponse({
    success: true,
    stats: {
      totalOrders: Number(orderCountRow?.count ?? 0),
      totalUsers: Number(userCountRow?.count ?? 0),
      totalProducts: Number(productCountRow?.count ?? 0),
      totalRevenue: Number(revenueRow?.total ?? 0),
    },
    recentOrders: (recentOrdersRes.results || []).map(mapOrderRow),
    users,
    db: "d1",
  });
}

export async function handleAdminDbInspect(request: Request, env: Env): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const [userCount, orderCount, productCount, activityCount, activitiesRes] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS count FROM users").first<{ count: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS count FROM orders").first<{ count: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS count FROM products").first<{ count: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS count FROM activity_logs").first<{ count: number }>(),
    env.DB.prepare("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 20").all<ActivityRow>(),
  ]);

  const recentActivities = (activitiesRes.results || []).map((row) => ({
    _id: row.id,
    id: row.id,
    userId: row.user_id,
    userEmail: row.user_email,
    action: row.action,
    details: safeJsonParse(row.details_json, {}),
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    createdAt: row.created_at,
  }));

  return jsonResponse({
    success: true,
    databaseInfo: {
      engine: "Cloudflare D1 (SQLite)",
      databaseName: "freshmart-db",
      connectionState: "Connected & Active",
      collections: [
        {
          name: "users",
          description: "Stores registered customer profiles, credentials (PBKDF2 salted hashes), roles & encrypted addresses",
          count: Number(userCount?.count ?? 0),
        },
        {
          name: "orders",
          description: "Stores placed grocery orders, line items, GPS coordinates, tracking status & delivery rider assignments",
          count: Number(orderCount?.count ?? 0),
        },
        {
          name: "products",
          description: "Stores catalog products, live stock inventory, prices, categories & farm origins",
          count: Number(productCount?.count ?? 0),
        },
        {
          name: "activity_logs",
          description: "Stores user behavior audit trail: logins, signups, cart events, GPS queries, order actions",
          count: Number(activityCount?.count ?? 0),
        },
      ],
    },
    recentActivities,
  });
}

export async function handleAdminActivities(request: Request, env: Env): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const url = new URL(request.url);
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "30")));
  const action = url.searchParams.get("action");
  const email = url.searchParams.get("email");

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (action) {
    conditions.push("action = ?");
    params.push(String(action).slice(0, 60));
  }
  if (email) {
    const cleanEmail = String(email).trim().toLowerCase().slice(0, 100);
    const emailHash = cleanEmail === "guest" ? "guest" : await blindIndex(cleanEmail, env);
    conditions.push("(user_email = ? OR user_email = ?)");
    params.push(emailHash, cleanEmail);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const res = await env.DB.prepare(
    `SELECT * FROM activity_logs ${whereSql} ORDER BY created_at DESC LIMIT ?`
  )
    .bind(...params, limit)
    .all<ActivityRow>();

  const activities = (res.results || []).map((row) => ({
    _id: row.id,
    id: row.id,
    userId: row.user_id,
    userEmail: row.user_email,
    action: row.action,
    details: safeJsonParse(row.details_json, {}),
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    createdAt: row.created_at,
  }));

  return jsonResponse({ success: true, count: activities.length, activities });
}

export async function handleAdminGetOrders(request: Request, env: Env): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const res = await withD1Retry(() =>
    env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 100").all<OrderRow>()
  );
  const orders = (res.results || []).map(mapOrderRow);
  return jsonResponse({ success: true, count: orders.length, orders });
}

export async function handleAdminUpdateOrderStatus(
  orderId: string,
  request: Request,
  env: Env
): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const body = await readJsonBody<{ status?: string }>(request);
  const status = body?.status;
  if (!status || !VALID_STATUSES.has(status)) {
    return jsonResponse({ success: false, message: "Invalid status value" }, 400);
  }

  const existing = await withD1Retry(() =>
    env.DB.prepare("SELECT * FROM orders WHERE order_id = ? OR id = ?")
      .bind(orderId, orderId)
      .first<OrderRow>()
  );
  if (!existing) {
    return jsonResponse({ success: false, message: "Order not found" }, 404);
  }

  const nowIso = new Date().toISOString();
  const timestamps = safeJsonParse<Record<string, string>>(existing.status_timestamps_json, {});
  timestamps[STATUS_TS_KEY[status]] = nowIso;

  const clearTelemetry = status === "Delivered" || status === "Cancelled";
  const nextTelemetry = clearTelemetry ? null : existing.rider_telemetry_json;

  await env.DB.prepare(
    `UPDATE orders SET status = ?, status_timestamps_json = ?, rider_telemetry_json = ?, updated_at = ? WHERE id = ?`
  )
    .bind(status, JSON.stringify(timestamps), nextTelemetry, nowIso, existing.id)
    .run();

  const updated = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(existing.id).first<OrderRow>();
  return jsonResponse({
    success: true,
    message: `Order #${existing.order_id} status updated to ${status}`,
    order: updated ? mapOrderRow(updated) : mapOrderRow(existing),
  });
}

export async function handleAdminDeleteOrder(
  orderId: string,
  request: Request,
  env: Env
): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const del = await env.DB.prepare("DELETE FROM orders WHERE order_id = ? OR id = ?")
    .bind(orderId, orderId)
    .run();

  if (!del.meta.changes) {
    return jsonResponse({ success: false, message: "Order not found" }, 404);
  }

  return jsonResponse({
    success: true,
    message: `Order #${orderId} permanently deleted from Cloudflare D1`,
  });
}

export async function handleAdminCreateProduct(
  request: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const body = await readJsonBody<{
    name?: string;
    category?: string;
    price?: number;
    oldPrice?: number | null;
    unit?: string;
    image?: string;
    rating?: string | number;
    offer?: string;
    stock?: number;
    inStock?: boolean;
    description?: string;
    origin?: string;
  }>(request);

  if (!body?.name || typeof body.name !== "string" || !body.name.trim()) {
    return jsonResponse({ success: false, message: "Valid product name is required" }, 400);
  }

  const normalizedCategory = String(body.category || "").toLowerCase().trim();
  if (!VALID_PRODUCT_CATEGORIES.has(normalizedCategory)) {
    return jsonResponse(
      { success: false, message: `Invalid category. Must be one of: ${Array.from(VALID_PRODUCT_CATEGORIES).join(", ")}` },
      400
    );
  }

  const numPrice = Number(body.price);
  if (!Number.isFinite(numPrice) || numPrice < 0 || numPrice > 100000) {
    return jsonResponse({ success: false, message: "Valid positive price is required" }, 400);
  }

  let oldPrice: number | null = null;
  if (body.oldPrice !== undefined && body.oldPrice !== null && String(body.oldPrice) !== "") {
    const numOld = Number(body.oldPrice);
    if (!Number.isFinite(numOld) || numOld < 0 || numOld > 100000) {
      return jsonResponse({ success: false, message: "Invalid oldPrice value" }, 400);
    }
    oldPrice = Math.round(numOld * 100) / 100;
  }

  let stock = 50;
  if (body.stock !== undefined) {
    const numStock = Number(body.stock);
    if (!Number.isFinite(numStock) || numStock < 0 || numStock > 100000) {
      return jsonResponse({ success: false, message: "Valid non-negative stock is required" }, 400);
    }
    stock = Math.round(numStock);
  }

  const cleanImage = normalizeSafeImageUrl(body.image);
  if (!cleanImage) {
    return jsonResponse({ success: false, message: "Invalid or unsafe image URL" }, 400);
  }

  const id = newObjectIdHex();
  const nowIso = new Date().toISOString();
  const cleanName = String(body.name).trim().slice(0, 100);
  const price = Math.round(numPrice * 100) / 100;
  const unit = body.unit ? String(body.unit).slice(0, 20) : "/ kg";
  const rating = String(body.rating || "4.8").slice(0, 5);
  const offer = body.offer ? String(body.offer).trim().slice(0, 40) : "";
  const inStock = body.inStock !== undefined ? Boolean(body.inStock) : stock > 0;
  const description = body.description
    ? String(body.description).trim().slice(0, 500)
    : "Fresh premium quality grocery product.";
  const origin = body.origin ? String(body.origin).trim().slice(0, 100) : "Certified Organic Farm";

  await env.DB.prepare(
    `INSERT INTO products (id, name, category, price, old_price, unit, image, rating, offer, stock, in_stock, description, origin, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      cleanName,
      normalizedCategory,
      price,
      oldPrice,
      unit,
      cleanImage,
      rating,
      offer,
      stock,
      inStock ? 1 : 0,
      description,
      origin,
      nowIso,
      nowIso
    )
    .run();

  const row = await env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(id).first<ProductRow>();

  ctx.waitUntil(
    recordActivity(
      request,
      env,
      "ADMIN_ACTION",
      { actionType: "CREATE_PRODUCT", productId: id, productName: cleanName },
      auth.user
    )
  );

  return jsonResponse(
    {
      success: true,
      message: "Product added to Cloudflare D1 successfully with strict validation!",
      product: row ? mapProductRow(row) : undefined,
    },
    201
  );
}

export async function handleAdminUpdateProduct(
  id: string,
  request: Request,
  env: Env
): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const existing = await env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(id).first<ProductRow>();
  if (!existing) {
    return jsonResponse({ success: false, message: "Product not found" }, 404);
  }

  const body = await readJsonBody<Record<string, unknown>>(request);

  let nextStock = existing.stock;
  if (body?.stock !== undefined) {
    const parsedStock = Number(body.stock);
    if (!Number.isFinite(parsedStock) || parsedStock < 0 || parsedStock > 100000) {
      return jsonResponse({ success: false, message: "Invalid stock value" }, 400);
    }
    nextStock = Math.round(parsedStock);
  }

  const nextInStock =
    body?.inStock !== undefined
      ? Boolean(body.inStock)
      : body?.stock !== undefined
      ? nextStock > 0
      : Boolean(existing.in_stock);

  const nextName = body?.name !== undefined ? String(body.name).trim().slice(0, 100) : existing.name;
  if (!nextName) {
    return jsonResponse({ success: false, message: "Product name cannot be empty" }, 400);
  }

  const nextCategory = body?.category !== undefined ? String(body.category).toLowerCase().trim() : existing.category;
  if (!VALID_PRODUCT_CATEGORIES.has(nextCategory)) {
    return jsonResponse(
      { success: false, message: `Invalid category. Must be one of: ${Array.from(VALID_PRODUCT_CATEGORIES).join(", ")}` },
      400
    );
  }

  let nextPrice = existing.price;
  if (body?.price !== undefined) {
    const parsedPrice = Number(body.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 100000) {
      return jsonResponse({ success: false, message: "Invalid price value" }, 400);
    }
    nextPrice = Math.round(parsedPrice * 100) / 100;
  }

  let nextOldPrice = existing.old_price;
  if (body?.oldPrice !== undefined) {
    if (body.oldPrice === null || body.oldPrice === "") {
      nextOldPrice = null;
    } else {
      const parsedOld = Number(body.oldPrice);
      if (!Number.isFinite(parsedOld) || parsedOld < 0 || parsedOld > 100000) {
        return jsonResponse({ success: false, message: "Invalid oldPrice value" }, 400);
      }
      nextOldPrice = Math.round(parsedOld * 100) / 100;
    }
  }

  let nextImage = existing.image;
  if (body?.image !== undefined) {
    const safeImg = normalizeSafeImageUrl(body.image);
    if (!safeImg) {
      return jsonResponse({ success: false, message: "Invalid or unsafe image URL" }, 400);
    }
    nextImage = safeImg;
  }

  const nextUnit = body?.unit !== undefined ? String(body.unit).slice(0, 20) : existing.unit;
  const nextRating = body?.rating !== undefined ? String(body.rating).slice(0, 5) : existing.rating;
  const nextOffer = body?.offer !== undefined ? String(body.offer).trim().slice(0, 40) : existing.offer;
  const nextDesc = body?.description !== undefined ? String(body.description).trim().slice(0, 500) : existing.description;
  const nextOrigin = body?.origin !== undefined ? String(body.origin).trim().slice(0, 100) : existing.origin;
  const nowIso = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE products
     SET name = ?, category = ?, price = ?, old_price = ?, unit = ?, image = ?, rating = ?, offer = ?, stock = ?, in_stock = ?, description = ?, origin = ?, updated_at = ?
     WHERE id = ?`
  )
    .bind(
      nextName,
      nextCategory,
      nextPrice,
      nextOldPrice,
      nextUnit,
      nextImage,
      nextRating,
      nextOffer,
      nextStock,
      nextInStock ? 1 : 0,
      nextDesc,
      nextOrigin,
      nowIso,
      id
    )
    .run();

  const updated = await env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(id).first<ProductRow>();
  return jsonResponse({
    success: true,
    message: "Product updated successfully!",
    product: updated ? mapProductRow(updated) : undefined,
  });
}

export async function handleAdminDeleteProduct(id: string, request: Request, env: Env): Promise<Response> {
  const auth = await requireAdminUser(request, env);
  if ("error" in auth) return auth.error;

  const existing = await env.DB.prepare("SELECT name FROM products WHERE id = ?")
    .bind(id)
    .first<{ name: string }>();
  if (!existing) {
    return jsonResponse({ success: false, message: "Product not found" }, 404);
  }

  await env.DB.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
  return jsonResponse({
    success: true,
    message: `Product "${existing.name}" deleted from Cloudflare D1`,
  });
}
