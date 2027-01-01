const assert = require("assert");

const BASE_URL = (process.env.FRESHMART_URL || "https://freshmart.sonupatil2606.workers.dev").replace(/\/+$/, "");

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

async function main() {
  const startedAt = Date.now();

  const [health, products, region] = await Promise.all([
    apiJson("/api/health"),
    apiJson("/api/products?limit=5"),
    apiJson("/api/region"),
  ]);

  assert.strictEqual(health.status, 200, `/api/health failed (${health.status})`);
  assert.strictEqual(health.body?.status, "Healthy");

  assert.strictEqual(products.status, 200, `/api/products failed (${products.status})`);
  assert.ok(Array.isArray(products.body?.products) && products.body.products.length > 0, "Expected catalog products");

  assert.strictEqual(region.status, 200, `/api/region failed (${region.status})`);
  for (const code of ["IN", "NP", "BT", "BD", "LK", "MV", "MM", "PK"]) {
    assert.ok(region.body?.allowedCountries?.includes(code), `Missing allowed country ${code}`);
  }

  // Verify regional enforcement appropriate to caller's Cloudflare edge country
  if (region.body?.allowed === false) {
    const blockedSignup = await apiJson("/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Outside Region Probe",
        email: `outside_${Date.now()}@freshmart.local`,
        password: "ProbePass#2026",
      }),
    });
    assert.strictEqual(blockedSignup.status, 403, `Expected 403 REGION_RESTRICTED from ${region.body.country}`);
    assert.strictEqual(blockedSignup.body?.code, "REGION_RESTRICTED");
  } else {
    const badPhoneSignup = await apiJson("/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Foreign Phone Probe",
        email: `badphone_${Date.now()}@freshmart.local`,
        password: "ProbePass#2026",
        phone: "+1 415 555 0199",
      }),
    });
    assert.strictEqual(badPhoneSignup.status, 400, `Expected 400 for non-regional +1 phone`);
  }

  // Sensitive paths & unauthenticated endpoint probes
  const [
    envProbe,
    backendProbe,
    devVarsProbe,
    migrationsProbe,
    workerProbe,
    ordersProbe,
    createOrderProbe,
    adminProbe,
    geocodeProbe,
    badJsonProbe,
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
    apiJson("/api/admin/dashboard"),
    apiJson("/api/geocode?q=Powai+Mumbai"),
    apiJson("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    }),
  ]);

  assert.strictEqual(envProbe.status, 403);
  assert.strictEqual(backendProbe.status, 403);
  assert.strictEqual(devVarsProbe.status, 403);
  assert.strictEqual(migrationsProbe.status, 403);
  assert.strictEqual(workerProbe.status, 403);
  assert.strictEqual(ordersProbe.status, 401);
  assert.strictEqual(createOrderProbe.status, 401);
  assert.strictEqual(adminProbe.status, 401);
  assert.strictEqual(geocodeProbe.status, 401);
  assert.strictEqual(badJsonProbe.status, 400);

  console.log(
    JSON.stringify(
      {
        success: true,
        target: BASE_URL,
        edgeCountry: region.body.country,
        edgeAllowedForSignup: region.body.allowed,
        regionEnforcementVerified: region.body.allowed ? "rejected +1 foreign phone (400)" : "blocked non-regional signup (403)",
        securityProbesPassed: 10,
        elapsedMs: Date.now() - startedAt,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("DAILY EDGE CHECK FAILED:", err);
  process.exit(1);
});
