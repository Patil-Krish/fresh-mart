export const DELIVERY_HUB = {
  lat: 19.129,
  lng: 72.894,
  maxRadiusKm: 15,
  name: "Powai Dark Hub #4, Mumbai",
};

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isValidCoord(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/** Compute hub-to-door estimated delivery minutes consistently across checkout, geocode, and assistant. */
export function estimateDeliveryMinutes(distanceKm: number): number {
  const safeDist = Math.max(0, Number(distanceKm) || 0);
  return Math.max(10, Math.round(safeDist * 4 + 8));
}

export function maskPhone(phone?: string): string {
  const digits = String(phone || "").replace(/\s+/g, "");
  if (!digits) return "";
  if (digits.length <= 4) return "****";
  return `${digits.slice(0, 3)} ******${digits.slice(-4)}`;
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

export function isSensitivePath(requestPath: string): boolean {
  let decoded = requestPath || "";
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    decoded = requestPath || "";
  }
  const normalized = decoded.replace(/\\/g, "/").toLowerCase();
  return (
    normalized.includes("/backend") ||
    normalized.includes("users.json") ||
    normalized.includes("orders.json") ||
    normalized.includes(".env") ||
    normalized.includes(".dev.vars") ||
    normalized.includes("/migrations") ||
    normalized.includes("/worker") ||
    normalized.includes("/cloudflare.config") ||
    normalized.includes("/tsconfig") ||
    normalized.includes(".oxlintrc") ||
    normalized.includes("/.wrangler") ||
    normalized.includes("/.cloudflare") ||
    normalized.includes("/scripts") ||
    normalized.includes("/test") ||
    normalized.includes("/vendor") ||
    normalized.includes("/readme") ||
    normalized.includes("/package.json") ||
    normalized.includes("/package-lock.json") ||
    normalized.includes("/.git") ||
    normalized.includes("node_modules") ||
    normalized.endsWith(".js.map")
  );
}

export async function checkRateLimit(
  limiter: RateLimit | undefined,
  key: string
): Promise<boolean> {
  if (!limiter) return true;
  try {
    const res = await limiter.limit({ key });
    return res.success;
  } catch {
    return true;
  }
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, private",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Permitted-Cross-Domain-Policies": "none",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(self)",
    ...extraHeaders,
  });
  return new Response(JSON.stringify(data), { status, headers });
}

const TRUSTED_CORS_ORIGINS = new Set([
  "https://patil-krish.github.io",
]);

export function withCors(request: Request, response: Response): Response {
  const origin = request.headers.get("origin");
  if (!origin) return response;

  const reqOrigin = new URL(request.url).origin;
  if (origin === reqOrigin || TRUSTED_CORS_ORIGINS.has(origin)) {
    const headers = new Headers(response.headers);
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Vary", "Origin");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
  return response;
}

export async function readJsonBody<T = Record<string, unknown>>(request: Request, maxBytes = 204_800): Promise<T | null> {
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > maxBytes) {
    throw Object.assign(new Error("Request payload too large"), { status: 413 });
  }
  const text = await request.text();
  if (text.length > maxBytes) {
    throw Object.assign(new Error("Request payload too large"), { status: 413 });
  }
  if (!text.trim()) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw Object.assign(new Error("Invalid JSON request body"), { status: 400 });
  }
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`).slice(0, 80);
}
