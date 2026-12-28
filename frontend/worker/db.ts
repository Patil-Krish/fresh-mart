import { blindIndex, decryptField, deriveFieldCryptoKeys, newObjectIdHex, type FieldCryptoKeys } from "./crypto.ts";
import { clientIp, maskPhone } from "./security.ts";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  email_hash: string | null;
  password: string;
  phone: string;
  address: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface ProductRow {
  id: string;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  unit: string;
  image: string;
  rating: string;
  offer: string;
  stock: number;
  in_stock: number;
  description: string;
  origin: string;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: string;
  order_id: string;
  user_id: string;
  user_email: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  payment_method: string;
  items_json: string;
  total_amount: number;
  status: string;
  status_timestamps_json: string;
  estimated_delivery_minutes: number;
  delivery_lat: number;
  delivery_lng: number;
  rider_lat: number;
  rider_lng: number;
  rider_telemetry_json: string | null;
  rider_id: string;
  rider_email: string;
  rider_name: string;
  rider_phone: string;
  client_order_key?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityRow {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  details_json: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

function isRetryableD1Error(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("d1_error") ||
    msg.includes("sqlite_busy") ||
    msg.includes("network connection lost") ||
    msg.includes("object to be reset") ||
    msg.includes("overloaded") ||
    msg.includes("temporarily unavailable") ||
    msg.includes("internal error")
  );
}

export async function withD1Retry<T>(operation: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastErr = err;
      if (attempt >= maxAttempts || !isRetryableD1Error(err)) {
        throw err;
      }
      const jitterMs = 25 * attempt + Math.floor(Math.random() * 25);
      await new Promise((resolve) => setTimeout(resolve, jitterMs));
    }
  }
  throw lastErr;
}

export function mapProductRow(row: ProductRow) {
  let img = row.image || "/image/placeholder-product.svg";
  if (img.startsWith("image/")) {
    img = `/${img}`;
  }
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    oldPrice: row.old_price,
    unit: row.unit,
    image: img,
    rating: row.rating,
    offer: row.offer,
    stock: row.stock,
    inStock: Boolean(row.in_stock),
    description: row.description,
    origin: row.origin,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapOrderRow(row: OrderRow) {
  const items = safeJsonParse<Array<{ name: string; price: number; quantity: number; unit?: string; image?: string }>>(
    row.items_json,
    []
  );
  const statusTimestamps = safeJsonParse<Record<string, string>>(row.status_timestamps_json, {
    confirmedAt: row.created_at,
  });
  const riderTelemetry = safeJsonParse<Record<string, unknown> | null>(row.rider_telemetry_json, null);

  return {
    _id: row.id,
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    userEmail: row.user_email,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    deliveryAddress: row.delivery_address,
    paymentMethod: row.payment_method,
    items,
    totalAmount: row.total_amount,
    status: row.status,
    statusTimestamps,
    estimatedDeliveryMinutes: row.estimated_delivery_minutes,
    deliveryCoordinates: { lat: row.delivery_lat, lng: row.delivery_lng },
    dest_lat: row.delivery_lat,
    dest_lng: row.delivery_lng,
    riderCoordinates: { lat: row.rider_lat, lng: row.rider_lng },
    riderTelemetry,
    riderId: row.rider_id,
    riderEmail: row.rider_email,
    riderName: row.rider_name,
    riderPhone: row.rider_phone,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function sanitizeOrderForClient(order: ReturnType<typeof mapOrderRow>, fullAccess: boolean) {
  const isOutForDelivery = order.status === "Out for Delivery";
  const base = {
    orderId: order.orderId,
    status: order.status,
    statusTimestamps: order.statusTimestamps || { confirmedAt: order.createdAt },
    estimatedDeliveryMinutes: order.estimatedDeliveryMinutes,
    deliveryCoordinates: order.deliveryCoordinates,
    riderCoordinates: isOutForDelivery ? order.riderCoordinates : null,
    riderTelemetry: isOutForDelivery ? order.riderTelemetry : null,
    riderName: order.riderName,
    riderPhone: maskPhone(order.riderPhone),
    items: Array.isArray(order.items)
      ? order.items.map((item) => ({ name: item.name, quantity: item.quantity, unit: item.unit }))
      : [],
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
  if (!fullAccess) return base;
  return {
    ...order,
    customerPhone: maskPhone(order.customerPhone),
    riderPhone: maskPhone(order.riderPhone),
    riderCoordinates: isOutForDelivery ? order.riderCoordinates : null,
    riderTelemetry: isOutForDelivery ? order.riderTelemetry : null,
  };
}

export async function toSafeUserObject(row: UserRow, env: Env, precomputed?: FieldCryptoKeys) {
  const keys = precomputed || (await deriveFieldCryptoKeys(env));
  const [email, phone, address] = await Promise.all([
    row.email.startsWith("enc:v1:") ? decryptField(row.email, env, keys) : row.email,
    row.phone.startsWith("enc:v1:") ? decryptField(row.phone, env, keys) : row.phone,
    row.address.startsWith("enc:v1:") ? decryptField(row.address, env, keys) : row.address,
  ]);
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email,
    phone,
    address,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toSessionUserObject(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
  };
}

export async function recordActivity(
  request: Request,
  env: Env,
  action: string,
  details: Record<string, unknown> = {},
  user: { id?: string; email?: string } | null = null
): Promise<void> {
  try {
    const userId = user?.id || "guest";
    const rawEmail = user?.email || "";
    const userEmail = rawEmail
      ? rawEmail.length === 64 && /^[a-f0-9]+$/i.test(rawEmail)
        ? rawEmail
        : await blindIndex(rawEmail, env)
      : "guest";

    const ipAddress = clientIp(request).slice(0, 45);
    const userAgent = (request.headers.get("user-agent") || "").slice(0, 250);
    const nowIso = new Date().toISOString();

    await withD1Retry(() =>
      env.DB.prepare(
        `INSERT INTO activity_logs (id, user_id, user_email, action, details_json, ip_address, user_agent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          newObjectIdHex(),
          userId,
          userEmail,
          String(action).slice(0, 60),
          JSON.stringify(details && typeof details === "object" ? details : {}),
          ipAddress,
          userAgent,
          nowIso
        )
        .run()
    );
  } catch (err) {
    console.error(
      JSON.stringify({
        message: "activity log failed",
        error: err instanceof Error ? err.message : String(err),
      })
    );
  }
}
