const assert = require("assert");
const crypto = require("crypto");

const BASE_URL = (process.env.FRESHMART_URL || "https://freshmart.sonupatil2606.workers.dev").replace(/\/+$/, "");
const USER_COUNT = Math.max(10, Number(process.env.USER_COUNT || process.argv[2] || 15));

const SHOPPING_BASKETS = [
  [
    { name: "Potato", quantity: 2 },
    { name: "Onion", quantity: 2 },
    { name: "Tomato", quantity: 2 },
  ],
  [
    { name: "A2 Desi Gir Cow Milk", quantity: 2 },
    { name: "Butter", quantity: 1 },
    { name: "Cheese Slices", quantity: 1 },
  ],
  [
    { name: "Banana", quantity: 2 },
    { name: "Mango", quantity: 1 },
    { name: "Papaya", quantity: 1 },
  ],
  [
    { name: "Classic Italian Tiramisu Cup", quantity: 2 },
    { name: "Warm Chocolate Lava Fondant Cake", quantity: 1 },
  ],
  [
    { name: "Palak Spinach Leaves", quantity: 2 },
    { name: "Garlic", quantity: 1 },
    { name: "Paneer Fresh", quantity: 1 },
  ],
  [
    { name: "Potato", quantity: 2 },
    { name: "Butter", quantity: 1 },
    { name: "Banana", quantity: 2 },
  ],
  [
    { name: "Paneer Fresh", quantity: 1 },
    { name: "Tomato", quantity: 2 },
    { name: "Onion", quantity: 2 },
  ],
];

function pickRandomBasket() {
  const base = SHOPPING_BASKETS[crypto.randomInt(SHOPPING_BASKETS.length)];
  return base.map((item) => ({
    name: item.name,
    quantity: Math.min(2, item.quantity + crypto.randomInt(2)),
  }));
}

async function apiJson(path, options = {}) {
  const start = Date.now();
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, ok: res.ok, body, latencyMs: Date.now() - start };
}

async function runShopperJourney(index, runTag) {
  const email = `daily_load_${runTag}_${index}_${crypto.randomBytes(2).toString("hex")}@freshmart.local`;
  const password = `FreshPass#${index}_2026`;
  const name = `Daily Shopper ${index}`;
  const phone = `+91 98100 ${String(10000 + index).slice(-5)}`;
  const basket = pickRandomBasket();
  const latencies = [];

  const signup = await apiJson("/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, phone, address: `Flat ${100 + index}, Powai, Mumbai` }),
  });
  latencies.push(signup.latencyMs);
  assert.strictEqual(signup.status, 201, `User ${index} signup failed (${signup.status})`);

  const login = await apiJson("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  latencies.push(login.latencyMs);
  assert.strictEqual(login.status, 200, `User ${index} login failed`);
  const token = login.body.token;
  assert.ok(token, `User ${index} missing token`);

  const me = await apiJson("/api/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  latencies.push(me.latencyMs);
  assert.strictEqual(me.status, 200);
  assert.strictEqual(me.body.user.email, email);

  const firstItemName = basket[0].name.split(" ")[0];
  const search = await apiJson(`/api/products?search=${encodeURIComponent(firstItemName)}&limit=10`);
  latencies.push(search.latencyMs);
  assert.strictEqual(search.status, 200);
  assert.ok(search.body.products.length > 0, `User ${index} search returned 0 items`);

  const coupon = await apiJson("/api/coupons/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "WELCOME20", subtotal: 250 }),
  });
  latencies.push(coupon.latencyMs);
  assert.strictEqual(coupon.status, 200);
  assert.strictEqual(coupon.body.valid, true);

  const idempotencyKey = crypto.randomUUID();
  const paymentMethod = crypto.randomInt(2) === 0 ? "UPI" : "COD";
  const orderPayload = {
    items: basket,
    deliveryAddress: `Tower ${index}, Hiranandani Gardens, Powai, Mumbai`,
    paymentMethod,
    couponCode: "WELCOME20",
    clientOrderKey: idempotencyKey,
  };

  const order = await apiJson("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(orderPayload),
  });
  latencies.push(order.latencyMs);
  assert.strictEqual(order.status, 201, `User ${index} order failed (${order.status})`);
  const orderId = order.body.order.orderId;

  const replay = await apiJson("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(orderPayload),
  });
  latencies.push(replay.latencyMs);
  assert.strictEqual(replay.status, 200, `User ${index} idempotent replay failed`);
  assert.strictEqual(replay.body.deduplicated, true);
  assert.strictEqual(replay.body.order.orderId, orderId);

  const history = await apiJson("/api/orders", {
    headers: { Authorization: `Bearer ${token}` },
  });
  latencies.push(history.latencyMs);
  assert.strictEqual(history.status, 200);
  assert.ok(history.body.orders.some((o) => o.orderId === orderId));

  const del = await apiJson("/api/me", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  latencies.push(del.latencyMs);
  assert.strictEqual(del.status, 200);

  return { index, orderId, totalAmount: order.body.order.totalAmount, latencies };
}

async function main() {
  const runTag = Date.now().toString(36);
  const startAll = Date.now();
  console.log(`Running ${USER_COUNT}-account concurrent shopper test against ${BASE_URL}...`);

  const health = await apiJson("/api/health");
  assert.strictEqual(health.status, 200, `Health check failed`);

  const results = await Promise.all(
    Array.from({ length: USER_COUNT }, (_, i) => runShopperJourney(i + 1, runTag))
  );

  const probeEmail = `sec_probe_${runTag}_${crypto.randomBytes(2).toString("hex")}@freshmart.local`;
  const probePassword = `SecProbe#${runTag}_2026`;
  const probeSignup = await apiJson("/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Security Probe", email: probeEmail, password: probePassword }),
  });
  assert.strictEqual(probeSignup.status, 201);
  const probeToken = probeSignup.body.token;
  const firstOrderId = results[0].orderId;

  const [
    envProbe,
    backendProbe,
    devVarsProbe,
    migrationsProbe,
    workerProbe,
    unauthOrderProbe,
    unauthCreateOrderProbe,
    unauthSingleOrderProbe,
    unauthAdminProbe,
    unauthGeocodeProbe,
    idorOrderProbe,
    nonAdminProbe,
    badJsonProbe,
    badItemProbe,
    oversellProbe,
  ] = await Promise.all([
    apiJson("/.env"),
    apiJson("/backend/config/db.js"),
    apiJson("/.dev.vars"),
    apiJson("/migrations/0001_init.sql"),
    apiJson("/worker/index.ts"),
    apiJson("/api/orders"),
    apiJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ name: "Potato", quantity: 1 }] }),
    }),
    apiJson(`/api/orders/${encodeURIComponent(firstOrderId)}`),
    apiJson("/api/admin/dashboard"),
    apiJson("/api/geocode?q=Powai+Mumbai"),
    apiJson(`/api/orders/${encodeURIComponent(firstOrderId)}`, {
      headers: { Authorization: `Bearer ${probeToken}` },
    }),
    apiJson("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${probeToken}` },
    }),
    apiJson("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    }),
    apiJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${probeToken}` },
      body: JSON.stringify({
        items: [{ name: "Potato", quantity: 2 }, { productId: "non-existent", quantity: 1 }],
      }),
    }),
    apiJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${probeToken}` },
      body: JSON.stringify({
        items: Array.from({ length: 10 }, () => ({ name: "Potato", quantity: 20 })),
      }),
    }),
  ]);

  const probeDel = await apiJson("/api/me", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${probeToken}` },
  });
  assert.strictEqual(probeDel.status, 200);

  assert.strictEqual(envProbe.status, 403);
  assert.strictEqual(backendProbe.status, 403);
  assert.strictEqual(devVarsProbe.status, 403);
  assert.strictEqual(migrationsProbe.status, 403);
  assert.strictEqual(workerProbe.status, 403);
  assert.strictEqual(unauthOrderProbe.status, 401);
  assert.strictEqual(unauthCreateOrderProbe.status, 401);
  assert.strictEqual(unauthSingleOrderProbe.status, 401);
  assert.strictEqual(unauthAdminProbe.status, 401);
  assert.strictEqual(unauthGeocodeProbe.status, 401);
  assert.strictEqual(idorOrderProbe.status, 403);
  assert.strictEqual(nonAdminProbe.status, 403);
  assert.strictEqual(badJsonProbe.status, 400);
  assert.strictEqual(badItemProbe.status, 400);
  assert.strictEqual(oversellProbe.status, 409);

  const allLatencies = results.flatMap((r) => r.latencies).sort((a, b) => a - b);
  const avgMs = Math.round(allLatencies.reduce((a, b) => a + b, 0) / allLatencies.length);
  const p95Ms = allLatencies[Math.floor(allLatencies.length * 0.95)] || 0;
  const elapsedSec = ((Date.now() - startAll) / 1000).toFixed(2);

  console.log(
    JSON.stringify(
      {
        success: true,
        target: BASE_URL,
        concurrentAccountsOpenedAndOrdered: results.length,
        totalRequests: allLatencies.length + 17,
        elapsedSeconds: Number(elapsedSec),
        avgLatencyMs: avgMs,
        p95LatencyMs: p95Ms,
        securityProbesPassed: 15,
        createdOrderIds: results.map((r) => r.orderId),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("LOAD TEST FAILED:", err);
  process.exit(1);
});
