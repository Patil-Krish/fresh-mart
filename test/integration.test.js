const test = require('node:test');
const assert = require('node:assert');
const http = require('http');

const BASE_URL = 'http://localhost:5000';

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

test('Integration Test Suite - FreshMart End-to-End API Workflows', async (t) => {
  let userToken = '';
  const testEmail = `testuser_${Date.now()}@freshmart.local`;
  const testPassword = 'Password@123';
  let createdOrderId = '';

  await t.test('1. Catalog API Integration (/api/products)', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/products?limit=10',
      method: 'GET'
    });

    assert.strictEqual(res.status, 200, 'Products endpoint should return HTTP 200');
    assert.strictEqual(res.body.success, true, 'Response body success should be true');
    assert.ok(Array.isArray(res.body.products), 'Products should be an array');
    assert.ok(res.body.totalCount >= 400, 'Total count should be at least 400 deduplicated products');
    assert.strictEqual(res.body.products.length, 10, 'Should return limited 10 products');
  });

  await t.test('2. Specific Category & Search Filter Integration', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/products?category=dessert&search=tiramisu',
      method: 'GET'
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.products.length > 0, 'Should find dessert products for tiramisu');
    res.body.products.forEach((p) => {
      assert.strictEqual(p.category, 'dessert');
      assert.ok(p.name.toLowerCase().includes('tiramisu'));
      assert.ok(p.image && !p.image.includes('freshmart-logo.svg'), 'Image should be a real photograph');
    });
  });

  await t.test('3. User Authentication Flow (Signup -> Login)', async () => {
    // 3a. Register new user
    const signupRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/signup',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        name: 'Integration Test User',
        email: testEmail,
        password: testPassword
      }
    );

    assert.ok(
      signupRes.status === 201 || signupRes.status === 200,
      `Signup status should be 200 or 201 (got ${signupRes.status})`
    );
    assert.strictEqual(signupRes.body.success, true);
    assert.ok(signupRes.body.token, 'Signup should provide JWT auth token');

    // 3b. Login with created credentials
    const loginRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        email: testEmail,
        password: testPassword
      }
    );

    assert.strictEqual(loginRes.status, 200, 'Login status should be 200');
    assert.strictEqual(loginRes.body.success, true);
    assert.ok(loginRes.body.token, 'Login should return valid auth token');
    userToken = loginRes.body.token;
  });

  await t.test('4. Protected Order Placement Flow (/api/orders)', async () => {
    assert.ok(userToken, 'User token is required for order integration');

    // 4a. Verify unauthorized access is blocked
    const unauthRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/orders',
      method: 'GET'
    });
    assert.strictEqual(unauthRes.status, 401, 'Unauthenticated order access should return 401 Unauthorized');

    // 4b. Place real order with auth token
    const orderPayload = {
      items: [
        { name: 'Classic Italian Tiramisu Cup', price: 150, quantity: 2 },
        { name: 'Warm Chocolate Lava Fondant Cake', price: 95, quantity: 1 }
      ],
      totalAmount: 395,
      deliveryAddress: 'Flat 402, Greenfield Apartments, Mumbai, Maharashtra 400001',
      paymentMethod: 'UPI'
    };

    const placeOrderRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`
        }
      },
      orderPayload
    );

    assert.ok(
      placeOrderRes.status === 201 || placeOrderRes.status === 200,
      `Order creation should succeed (got ${placeOrderRes.status})`
    );
    assert.strictEqual(placeOrderRes.body.success, true);
    assert.ok(placeOrderRes.body.order, 'Should return created order object');
    createdOrderId = placeOrderRes.body.order._id || placeOrderRes.body.order.id;

    // 4c. Verify created order is in user order history
    const userOrdersRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/orders',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${userToken}`
      }
    });

    assert.strictEqual(userOrdersRes.status, 200);
    assert.strictEqual(userOrdersRes.body.success, true);
    assert.ok(Array.isArray(userOrdersRes.body.orders), 'Orders should be an array');
    const matched = userOrdersRes.body.orders.find((o) => (o._id || o.id) === createdOrderId);
    assert.ok(matched, 'Placed order should exist in user order history');
    assert.strictEqual(matched.totalAmount, 395);
  });

  await t.test('5. Static Frontend Asset Serving', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/',
      method: 'GET'
    });

    assert.strictEqual(res.status, 200, 'Root URL should serve 200 OK');
    assert.ok(
      typeof res.body === 'string' && res.body.includes('<div id="root">'),
      'Frontend HTML bundle should be served'
    );
  });
});
