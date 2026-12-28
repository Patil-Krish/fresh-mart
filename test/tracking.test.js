const test = require('node:test');
const assert = require('node:assert');

function isValidCoord(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function maskPhone(phone) {
  const digits = String(phone || '').replace(/\s+/g, '');
  if (!digits) return '';
  if (digits.length <= 4) return '****';
  return `${digits.slice(0, 3)} ******${digits.slice(-4)}`;
}

const VALID_TRANSITIONS = {
  Confirmed: ['Packing', 'Cancelled'],
  Packing: ['Out for Delivery', 'Cancelled'],
  'Out for Delivery': ['Arrived', 'Delivered', 'Cancelled'],
  Arrived: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

function canTransition(fromStatus, toStatus) {
  return (VALID_TRANSITIONS[fromStatus] || []).includes(toStatus);
}

function formatEtaText(status, etaMinutes, distanceKm) {
  if (status === 'Delivered') return 'Delivered';
  if (status === 'Arrived' || (status === 'Out for Delivery' && distanceKm <= 0.05)) {
    return 'Arriving now (< 50 m)';
  }
  return `${etaMinutes} mins (${distanceKm} km away)`;
}

test('Order Tracking — Coordinate Validation, State Machine, ETA & Privacy', async (t) => {
  await t.test('Coordinate validation accepts valid Mumbai coords and rejects out-of-range/NaN', () => {
    assert.strictEqual(isValidCoord(19.1176, 72.9060), true);
    assert.strictEqual(isValidCoord(-90, 180), true);
    assert.strictEqual(isValidCoord(91, 72.9), false);
    assert.strictEqual(isValidCoord(19.1, 181), false);
    assert.strictEqual(isValidCoord(NaN, 72.9), false);
  });

  await t.test('Haversine detects physically impossible jump (> 120 km/h)', () => {
    // Powai to Pune (~120 km) in 5 seconds is impossible
    const jumpKm = haversineKm(19.1290, 72.8940, 18.5204, 73.8567);
    const elapsedHours = 5 / 3600;
    assert.ok(jumpKm / elapsedHours > 120, 'Should flag impossible jump');
  });

  await t.test('Status state machine enforces valid progression', () => {
    assert.strictEqual(canTransition('Confirmed', 'Packing'), true);
    assert.strictEqual(canTransition('Packing', 'Out for Delivery'), true);
    assert.strictEqual(canTransition('Out for Delivery', 'Arrived'), true);
    assert.strictEqual(canTransition('Arrived', 'Delivered'), true);
    assert.strictEqual(canTransition('Delivered', 'Out for Delivery'), false);
    assert.strictEqual(canTransition('Cancelled', 'Packing'), false);
  });

  await t.test('ETA formatting shows consistent text and Arrived within 50m', () => {
    assert.strictEqual(formatEtaText('Out for Delivery', 7, 1.4), '7 mins (1.4 km away)');
    assert.strictEqual(formatEtaText('Out for Delivery', 1, 0.04), 'Arriving now (< 50 m)');
    assert.strictEqual(formatEtaText('Delivered', 0, 0), 'Delivered');
  });

  await t.test('Phone masking hides middle digits for privacy', () => {
    assert.strictEqual(maskPhone('+91 98251 44320'), '+91 ******4320');
    assert.strictEqual(maskPhone(''), '');
  });
});
