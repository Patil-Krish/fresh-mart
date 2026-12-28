const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

// We will require the coupon module that we are about to build
let couponEngine;
try {
  couponEngine = require('../js/coupon-engine.js');
} catch (e) {
  couponEngine = null;
}

test('TDD: Coupon & Promo Code Validation Engine', async (t) => {
  await t.test('Engine module must exist and export applyCoupon function', () => {
    assert.ok(couponEngine, 'coupon-engine.js must be created and loadable');
    assert.strictEqual(typeof couponEngine.applyCoupon, 'function', 'applyCoupon must be a function');
  });

  await t.test('FRESH20 coupon gives 20% discount on orders above Rs 300 (max Rs 100)', () => {
    // Under minimum threshold -> error
    const lowResult = couponEngine.applyCoupon('FRESH20', 250);
    assert.strictEqual(lowResult.valid, false);
    assert.ok(lowResult.message.includes('300'));

    // Valid order above Rs 300
    const validResult = couponEngine.applyCoupon('FRESH20', 400);
    assert.strictEqual(validResult.valid, true);
    assert.strictEqual(validResult.discount, 80); // 20% of 400 = 80
    assert.strictEqual(validResult.finalTotal, 320);

    // Capped at max discount 100
    const cappedResult = couponEngine.applyCoupon('FRESH20', 800);
    assert.strictEqual(cappedResult.valid, true);
    assert.strictEqual(cappedResult.discount, 100);
    assert.strictEqual(cappedResult.finalTotal, 700);
  });

  await t.test('FREEDEL coupon gives free delivery (Rs 30 discount) on orders >= Rs 499', () => {
    const res = couponEngine.applyCoupon('FREEDEL', 550);
    assert.strictEqual(res.valid, true);
    assert.strictEqual(res.discount, 30);
    assert.strictEqual(res.finalTotal, 520);
  });

  await t.test('FLAT50 coupon gives flat Rs 50 off on orders >= Rs 500', () => {
    const res = couponEngine.applyCoupon('FLAT50', 600);
    assert.strictEqual(res.valid, true);
    assert.strictEqual(res.discount, 50);
    assert.strictEqual(res.finalTotal, 550);
  });

  await t.test('Invalid or expired coupon returns valid=false with helpful message', () => {
    const res = couponEngine.applyCoupon('UNKNOWN_CODE', 500);
    assert.strictEqual(res.valid, false);
    assert.strictEqual(res.discount, 0);
    assert.ok(res.message.includes('Invalid'));
  });

  await t.test('Case-insensitive and whitespace-tolerant code entry (e.g., " fresh20 ")', () => {
    const res = couponEngine.applyCoupon('   fresh20   ', 400);
    assert.strictEqual(res.valid, true);
    assert.strictEqual(res.discount, 80);
  });
});
