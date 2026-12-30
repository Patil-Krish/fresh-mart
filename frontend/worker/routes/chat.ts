import { COUPONS } from "../coupons.ts";
import {
  buildOrderRecommendations,
  generateGroundedReply,
  type ChatTurn,
  type StoreDataContext,
  type StoreOrderSummary,
  type StoreProduct,
} from "../assistant.ts";
import type { AuthPayload } from "../crypto.ts";
import { mapOrderRow, mapProductRow, withD1Retry, type OrderRow, type ProductRow } from "../db.ts";
import { authenticateRequest } from "./auth.ts";
import { checkRateLimit, clientIp, DELIVERY_HUB, jsonResponse, readJsonBody } from "../security.ts";

export async function loadStoreDataForUser(user: AuthPayload | null, env: Env): Promise<StoreDataContext> {
  const [productRows, orderRows] = await withD1Retry(() =>
    Promise.all([
      env.DB.prepare(
        `SELECT id, name, category, price, old_price, unit, image, rating, offer, stock, in_stock, description, origin, created_at, updated_at
         FROM products
         ORDER BY created_at DESC`
      ).all<ProductRow>(),
      user
        ? env.DB.prepare(
            `SELECT * FROM orders WHERE user_id = ? OR user_email = ? ORDER BY created_at DESC LIMIT 15`
          )
            .bind(user.id, user.email || "")
            .all<OrderRow>()
        : Promise.resolve({ results: [] as OrderRow[] }),
    ])
  );

  const products: StoreProduct[] = (productRows.results || []).map((r) => {
    const mapped = mapProductRow(r);
    return {
      id: mapped.id,
      name: mapped.name,
      category: mapped.category,
      price: Number(mapped.price),
      oldPrice: mapped.oldPrice !== null && mapped.oldPrice !== undefined ? Number(mapped.oldPrice) : null,
      unit: mapped.unit,
      image: mapped.image,
      rating: mapped.rating,
      offer: mapped.offer,
      stock: Number(mapped.stock),
      inStock: mapped.inStock,
      description: mapped.description,
      origin: mapped.origin,
    };
  });

  const orders: StoreOrderSummary[] = (orderRows.results || []).map((row) => {
    const mapped = mapOrderRow(row);
    return {
      orderId: mapped.orderId,
      status: mapped.status,
      totalAmount: Number(mapped.totalAmount),
      estimatedDeliveryMinutes: Number(mapped.estimatedDeliveryMinutes),
      deliveryAddress: mapped.deliveryAddress,
      items: Array.isArray(mapped.items)
        ? mapped.items.map((item) => ({ name: item.name, quantity: item.quantity, unit: item.unit }))
        : [],
      createdAt: mapped.createdAt,
    };
  });

  return {
    products,
    offers: Object.entries(COUPONS).map(([code, rule]) => ({
      code,
      label: rule.label,
      minOrder: rule.minOrder,
    })),
    delivery: {
      hubName: DELIVERY_HUB.name,
      maxRadiusKm: DELIVERY_HUB.maxRadiusKm,
      deliveryFee: 25,
      freeDeliveryAbove: 199,
    },
    orders,
    isAuthenticated: Boolean(user),
  };
}

export async function handleChatRequest(request: Request, env: Env): Promise<Response> {
  const allowed = await checkRateLimit(env.AUTH_LIMITER, `chat:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse(
      { success: false, message: "Too many assistant messages. Please wait a moment and try again." },
      429
    );
  }

  const body = await readJsonBody<{ message?: string; history?: ChatTurn[] }>(request);
  const message = String(body?.message || "").trim();
  if (!message) {
    return jsonResponse({ success: false, message: "Please enter a question or item name." }, 400);
  }

  const user = await authenticateRequest(request, env);
  const storeData = await loadStoreDataForUser(user, env);
  const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];
  const result = generateGroundedReply(message, storeData, history);

  return jsonResponse({
    success: true,
    ...result,
  });
}

export async function handleRecommendationsRequest(request: Request, env: Env): Promise<Response> {
  const user = await authenticateRequest(request, env);
  if (!user) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const allowed = await checkRateLimit(env.AUTH_LIMITER, `rec:${user.id}:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse(
      { success: false, message: "Too many recommendation requests. Please slow down and try again shortly." },
      429
    );
  }

  const storeData = await loadStoreDataForUser(user, env);
  const rec = buildOrderRecommendations(storeData, 6);
  return jsonResponse({
    success: true,
    ...rec,
  });
}
