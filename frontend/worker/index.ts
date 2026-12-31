import {
  ensureLoginAttemptsTable,
  handleClientActivity,
  handleDeleteAccount,
  handleGetProfile,
  handleLogin,
  handleRegionCheck,
  handleSignup,
  handleUpdateProfile,
} from "./routes/auth.ts";
import { handleGetProductById, handleGetProducts } from "./routes/products.ts";
import { handleChatRequest, handleRecommendationsRequest } from "./routes/chat.ts";
import {
  handleCreateOrder,
  handleGeocode,
  handleGetOrderById,
  handleGetUserOrders,
  handleOrderStream,
  handleRoutePath,
  handleUpdateRiderLocation,
  handleValidateCoupon,
} from "./routes/orders.ts";
import {
  handleAdminActivities,
  handleAdminCreateProduct,
  handleAdminDashboard,
  handleAdminDbInspect,
  handleAdminDeleteOrder,
  handleAdminDeleteProduct,
  handleAdminGetOrders,
  handleAdminUpdateOrderStatus,
  handleAdminUpdateProduct,
} from "./routes/admin.ts";
import { isSensitivePath, jsonResponse, withCors } from "./security.ts";

async function routeRequest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (isSensitivePath(path)) {
    return jsonResponse({ success: false, message: "Access forbidden" }, 403);
  }

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, Idempotency-Key",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  // Health Check
  if (path === "/api/health" && method === "GET") {
    let dbHealthy = false;
    try {
      const check = await env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
      dbHealthy = check?.ok === 1;
    } catch {
      dbHealthy = false;
    }
    return jsonResponse({
      success: dbHealthy,
      service: "FreshMart Cloudflare Edge Engine",
      status: dbHealthy ? "Healthy" : "Degraded",
      database: dbHealthy ? "Cloudflare D1 (Active & Connected)" : "Cloudflare D1 (Unavailable)",
      timestamp: new Date().toISOString(),
    }, dbHealthy ? 200 : 503);
  }

  // Auth Routes
  if (path === "/api/region" && method === "GET") return handleRegionCheck(request);
  if (path === "/signup" && method === "POST") return handleSignup(request, env, ctx);
  if (path === "/login" && method === "POST") return handleLogin(request, env, ctx);

  if (path === "/api/me") {
    if (method === "GET") return handleGetProfile(request, env);
    if (method === "PUT") return handleUpdateProfile(request, env);
    if (method === "DELETE") return handleDeleteAccount(request, env);
  }

  if (path === "/api/activity" && method === "POST") {
    return handleClientActivity(request, env, ctx);
  }

  // Grounded Shopping Assistant & History Recommendations Routes
  if (path === "/api/chat" && method === "POST") {
    return handleChatRequest(request, env);
  }
  if (path === "/api/recommendations" && method === "GET") {
    return handleRecommendationsRequest(request, env);
  }

  // Product Catalog Routes
  if (path === "/api/products" && method === "GET") {
    return handleGetProducts(request, env);
  }
  const productMatch = path.match(/^\/api\/products\/([^/]+)$/);
  if (productMatch && method === "GET") {
    return handleGetProductById(decodeURIComponent(productMatch[1]), env);
  }

  // Geo, Routing & Coupons
  if (path === "/api/geocode" && method === "GET") return handleGeocode(request, env);
  if (path === "/api/route" && method === "GET") return handleRoutePath(request, env);
  if (path === "/api/coupons/validate" && method === "POST") return handleValidateCoupon(request, env);

  // Order Routes
  if (path === "/api/orders") {
    if (method === "POST") return handleCreateOrder(request, env, ctx);
    if (method === "GET") return handleGetUserOrders(request, env);
  }

  const orderStreamMatch = path.match(/^\/api\/orders\/([^/]+)\/stream$/);
  if (orderStreamMatch && method === "GET") {
    return handleOrderStream(decodeURIComponent(orderStreamMatch[1]), request, env);
  }

  const orderLocationMatch = path.match(/^\/api\/orders\/([^/]+)\/location$/);
  if (orderLocationMatch && method === "POST") {
    return handleUpdateRiderLocation(decodeURIComponent(orderLocationMatch[1]), request, env);
  }

  const orderMatch = path.match(/^\/api\/orders\/([^/]+)$/);
  if (orderMatch && method === "GET") {
    return handleGetOrderById(decodeURIComponent(orderMatch[1]), request, env);
  }

  // Admin Routes
  if (path === "/api/admin/dashboard" && method === "GET") return handleAdminDashboard(request, env);
  if (path === "/api/admin/db-inspect" && method === "GET") return handleAdminDbInspect(request, env);
  if (path === "/api/admin/activities" && method === "GET") return handleAdminActivities(request, env);
  if (path === "/api/admin/orders" && method === "GET") return handleAdminGetOrders(request, env);

  const adminOrderStatusMatch = path.match(/^\/api\/admin\/orders\/([^/]+)\/status$/);
  if (adminOrderStatusMatch && method === "PATCH") {
    return handleAdminUpdateOrderStatus(decodeURIComponent(adminOrderStatusMatch[1]), request, env);
  }

  const adminOrderMatch = path.match(/^\/api\/admin\/orders\/([^/]+)$/);
  if (adminOrderMatch && method === "DELETE") {
    return handleAdminDeleteOrder(decodeURIComponent(adminOrderMatch[1]), request, env);
  }

  if (path === "/api/admin/products" && method === "POST") {
    return handleAdminCreateProduct(request, env, ctx);
  }

  const adminProductMatch = path.match(/^\/api\/admin\/products\/([^/]+)$/);
  if (adminProductMatch) {
    const id = decodeURIComponent(adminProductMatch[1]);
    if (method === "PATCH") return handleAdminUpdateProduct(id, request, env);
    if (method === "DELETE") return handleAdminDeleteProduct(id, request, env);
  }

  // Unknown API endpoints return structured JSON 404
  if (path.startsWith("/api/")) {
    return jsonResponse({ success: false, message: "Not found" }, 404);
  }

  // Browser navigation to /login or /signup serves the SPA shell
  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      const response = await routeRequest(request, env, ctx);
      console.log(
        JSON.stringify({
          message: "request handled",
          method: request.method,
          path: url.pathname,
          status: response.status,
        })
      );
      return withCors(request, response);
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err && typeof err.status === "number"
          ? err.status
          : 500;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(
        JSON.stringify({
          message: "request failed",
          method: request.method,
          path: url.pathname,
          status,
          error: errMsg,
        })
      );
      return withCors(
        request,
        jsonResponse(
          {
            success: false,
            message: status >= 500 ? "An unexpected error occurred on the server." : errMsg,
          },
          status
        )
      );
    }
  },

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const nowIso = new Date().toISOString();
    const cutoffIso = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const attemptCutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    ctx.waitUntil(
      (async () => {
        try {
          await ensureLoginAttemptsTable(env.DB);
          const [restockRes, pruneRes, pruneLockRes, statsRow] = await env.DB.batch([
            env.DB.prepare(
              `UPDATE products SET stock = 50, in_stock = 1, updated_at = ? WHERE stock < 20`
            ).bind(nowIso),
            env.DB.prepare(`DELETE FROM activity_logs WHERE created_at < ?`).bind(cutoffIso),
            env.DB.prepare(`DELETE FROM login_attempts WHERE last_attempt_at < ?`).bind(attemptCutoffIso),
            env.DB.prepare(
              `SELECT
                 (SELECT COUNT(*) FROM products) AS products,
                 (SELECT COUNT(*) FROM users) AS users,
                 (SELECT COUNT(*) FROM orders) AS orders`
            ),
          ]);
          console.log(
            JSON.stringify({
              message: "daily scheduled maintenance completed",
              cron: controller.cron,
              restockedProducts: restockRes?.meta?.changes ?? 0,
              prunedLogs: pruneRes?.meta?.changes ?? 0,
              prunedLockouts: pruneLockRes?.meta?.changes ?? 0,
              counts: statsRow?.results?.[0] ?? null,
            })
          );
        } catch (err) {
          console.error(
            JSON.stringify({
              message: "daily scheduled maintenance failed",
              cron: controller.cron,
              error: err instanceof Error ? err.message : String(err),
            })
          );
        }
      })()
    );
  },
} satisfies ExportedHandler<Env>;
