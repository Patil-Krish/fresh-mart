const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

let assistantModule;
let securityModule;

test.before(async () => {
  const modUrl = pathToFileURL(path.resolve(__dirname, '../frontend/worker/assistant.ts')).href;
  assistantModule = await import(modUrl);
  const secUrl = pathToFileURL(path.resolve(__dirname, '../frontend/worker/security.ts')).href;
  securityModule = await import(secUrl);
});

function createSampleStoreData(overrides = {}) {
  return {
    products: [
      {
        id: 'prod-potato',
        name: 'Potato',
        category: 'vegetable',
        price: 35,
        oldPrice: 45,
        unit: '/ 1 kg',
        image: '/image/potato.png',
        rating: '4.8',
        offer: 'FARM FRESH',
        stock: 40,
        inStock: true,
        description: 'Fresh local potatoes.',
        origin: 'Nashik Farms',
      },
      {
        id: 'prod-spinach',
        name: 'Spinach Leaves',
        category: 'vegetable',
        price: 30,
        oldPrice: 40,
        unit: '/ 250 g',
        image: '/image/spinach.png',
        rating: '4.9',
        offer: '',
        stock: 25,
        inStock: true,
        description: 'Fresh green spinach.',
        origin: 'Local Farms',
      },
      {
        id: 'prod-dahi',
        name: 'Curd Dahi',
        category: 'dairy',
        price: 60,
        oldPrice: 70,
        unit: '/ 400 g cup',
        image: '/image/dahi.png',
        rating: '4.8',
        offer: '',
        stock: 18,
        inStock: true,
        description: 'Thick fresh curd dahi.',
        origin: 'Dairy Hub',
      },
      {
        id: 'prod-paneer',
        name: 'Paneer Fresh',
        category: 'dairy',
        price: 95,
        oldPrice: 110,
        unit: '/ 200 g',
        image: '/image/paneer.png',
        rating: '4.9',
        offer: 'FRESH',
        stock: 15,
        inStock: true,
        description: 'Soft fresh malai paneer.',
        origin: 'Dairy Hub',
      },
      {
        id: 'prod-milk',
        name: 'A2 Desi Gir Cow Milk',
        category: 'dairy',
        price: 75,
        oldPrice: 85,
        unit: '/ 1 Litre bottle',
        image: '/image/fresh-milk.png',
        rating: '4.9',
        offer: 'A2 CERTIFIED',
        stock: 30,
        inStock: true,
        description: 'Pure A2 milk.',
        origin: 'Vedic Gaushala',
      },
      {
        id: 'prod-dragon',
        name: 'Dragon Fruit',
        category: 'fruit',
        price: 120,
        oldPrice: null,
        unit: '/ 1 pc',
        image: '/image/dragon.png',
        rating: '4.7',
        offer: '',
        stock: 0,
        inStock: false,
        description: 'Exotic pink dragon fruit.',
        origin: 'Local Farms',
      },
      {
        id: 'prod-mango',
        name: 'Alphonso Mango',
        category: 'fruit',
        price: 180,
        oldPrice: 220,
        unit: '/ 500 g',
        image: '/image/mango.png',
        rating: '4.9',
        offer: 'SEASONAL',
        stock: 22,
        inStock: true,
        description: 'Sweet Alphonso mangoes.',
        origin: 'Ratnagiri',
      },
      {
        id: 'prod-banana',
        name: 'Banana Robusta',
        category: 'fruit',
        price: 45,
        oldPrice: 55,
        unit: '/ 6 pcs',
        image: '/image/banana.png',
        rating: '4.8',
        offer: '',
        stock: 50,
        inStock: true,
        description: 'Ripe Robusta bananas.',
        origin: 'Jalgaon',
      },
      {
        id: 'prod-apple',
        name: 'Kashmir Apple',
        category: 'fruit',
        price: 140,
        oldPrice: 165,
        unit: '/ 500 g',
        image: '/image/apple.png',
        rating: '4.8',
        offer: '',
        stock: 35,
        inStock: true,
        description: 'Crisp apples.',
        origin: 'Kashmir',
      },
      {
        id: 'prod-chips',
        name: 'Classic Potato Chips Salted',
        category: 'snack',
        price: 20,
        oldPrice: 25,
        unit: '/ 50 g',
        image: '/image/potato-chips.png',
        rating: '4.7',
        offer: '',
        stock: 50,
        inStock: true,
        description: 'Salted potato chips.',
        origin: 'FreshMart Kitchen',
      },
      {
        id: 'prod-khatta',
        name: 'Khatta Meetha Namkeen',
        category: 'snack',
        price: 40,
        oldPrice: 50,
        unit: '/ 300 g',
        image: '/image/khatta.png',
        rating: '4.7',
        offer: '',
        stock: 30,
        inStock: true,
        description: 'Sweet and tangy mixture.',
        origin: 'Gujarat',
      },
    ],
    offers: [
      { code: 'FRESH50', label: '50% off (max Rs. 200)', minOrder: 299 },
      { code: 'WELCOME20', label: '20% welcome discount', minOrder: 0 },
    ],
    delivery: {
      hubName: 'Powai Dark Hub #4, Mumbai',
      maxRadiusKm: 15,
      deliveryFee: 25,
      freeDeliveryAbove: 199,
    },
    orders: [],
    isAuthenticated: false,
    ...overrides,
  };
}

test('FreshMart Shopping Assistant enforces all 9 rules strictly against STORE DATA', async (t) => {
  await t.test('Rule 1 & 2: answers strictly from STORE DATA and refuses missing items/policies', () => {
    const store = createSampleStoreData();

    const found = assistantModule.generateGroundedReply('What is the price of Potato?', store);
    assert.strictEqual(found.intent, 'products');
    assert.ok(found.products.length >= 1 && found.products.length <= 4);
    assert.strictEqual(found.products[0].id, 'prod-potato');
    assert.strictEqual(found.products[0].price, 35);
    assert.ok(found.reply.includes('₹35'));
    assert.ok(found.reply.includes('/ 1 kg'));

    const missing = assistantModule.generateGroundedReply('Do you have atta?', store);
    assert.strictEqual(missing.intent, 'missing_info');
    assert.strictEqual(missing.products.length, 0);
    assert.strictEqual(missing.reply, "I don't have that information. Please contact our staff.");

    const offers = assistantModule.generateGroundedReply('What coupons or offers are active?', store);
    assert.strictEqual(offers.intent, 'offers');
    assert.ok(offers.reply.includes('FRESH50'));
    assert.ok(offers.reply.includes('WELCOME20'));

    const delivery = assistantModule.generateGroundedReply('What is the delivery fee and area?', store);
    assert.strictEqual(delivery.intent, 'delivery_policy');
    assert.ok(delivery.reply.includes('15 km'));
    assert.ok(delivery.reply.includes('₹25'));
  });

  await t.test('Rule 3 & 4: supports English, Hindi, Gujarati, mixed, typos, and local names', () => {
    const store = createSampleStoreData();

    const hinglish = assistantModule.generateGroundedReply('aloo kitne ka hai?', store);
    assert.strictEqual(hinglish.language, 'hi');
    assert.strictEqual(hinglish.intent, 'products');
    assert.strictEqual(hinglish.products[0].id, 'prod-potato');

    const hindiDeva = assistantModule.generateGroundedReply('दूध का भाव बताओ', store);
    assert.strictEqual(hindiDeva.language, 'hi');
    assert.strictEqual(hindiDeva.products[0].id, 'prod-milk');
    assert.ok(/[\u0900-\u097F]/.test(hindiDeva.reply));

    const gujlish = assistantModule.generateGroundedReply('bateta ketla na che?', store);
    assert.strictEqual(gujlish.language, 'gu');
    assert.strictEqual(gujlish.products[0].id, 'prod-potato');

    const gujaratiScript = assistantModule.generateGroundedReply('દહીં કેટલાનું છે?', store);
    assert.strictEqual(gujaratiScript.language, 'gu');
    assert.strictEqual(gujaratiScript.products[0].id, 'prod-dahi');
    assert.ok(/[\u0A80-\u0AFF]/.test(gujaratiScript.reply));

    const typoPaneer = assistantModule.generateGroundedReply('paner price', store);
    assert.strictEqual(typoPaneer.products[0].id, 'prod-paneer');

    const typoPotato = assistantModule.generateGroundedReply('poteto rate', store);
    assert.strictEqual(typoPotato.products[0].id, 'prod-potato');
  });

  await t.test('Rule 5: asks one short clarifying question for unclear or unspecified healthy queries', () => {
    const store = createSampleStoreData();

    const unclear = assistantModule.generateGroundedReply('hello', store);
    assert.strictEqual(unclear.intent, 'clarify_unclear');
    assert.ok(unclear.reply.endsWith('?'));

    const healthyUnclear = assistantModule.generateGroundedReply('Suggest healthy food', store);
    assert.strictEqual(healthyUnclear.intent, 'clarify_healthy');
    assert.ok(healthyUnclear.reply.endsWith('?'));

    // Already specified healthy fruits -> do not ask again
    const healthyFruits = assistantModule.generateGroundedReply('healthy fruits', store);
    assert.strictEqual(healthyFruits.intent, 'products');
    assert.ok(healthyFruits.products.length >= 1 && healthyFruits.products.length <= 4);
    assert.ok(healthyFruits.products.every((p) => p.category === 'fruit' && p.inStock));
  });

  await t.test('Rule 6: states out-of-stock and suggests up to 2 in-stock alternatives from STORE DATA', () => {
    const store = createSampleStoreData();

    const oos = assistantModule.generateGroundedReply('Do you have Dragon Fruit?', store);
    assert.strictEqual(oos.intent, 'out_of_stock');
    assert.strictEqual(oos.products.length, 0);
    assert.ok(oos.alternatives.length >= 1 && oos.alternatives.length <= 2);
    assert.ok(oos.alternatives.every((a) => a.category === 'fruit' && a.inStock && a.stock > 0));
    assert.ok(oos.reply.toLowerCase().includes('out of stock'));
  });

  await t.test('Rule 7: never confirms unconfirmed order/refund; only reports verified order status', () => {
    const store = createSampleStoreData();

    const fakePlace = assistantModule.generateGroundedReply('place my order now', store);
    assert.ok(fakePlace.reply.toLowerCase().includes('no order has been placed'));

    const refund = assistantModule.generateGroundedReply('did my refund go through?', store);
    assert.strictEqual(refund.intent, 'missing_info');
    assert.strictEqual(refund.reply, "I don't have that information. Please contact our staff.");

    const guestOrder = assistantModule.generateGroundedReply('where is my order?', store);
    assert.strictEqual(guestOrder.intent, 'order_status');
    assert.ok(guestOrder.reply.toLowerCase().includes('sign in'));

    const authedStore = createSampleStoreData({
      isAuthenticated: true,
      orders: [
        {
          orderId: 'FM-TEST1234',
          status: 'Packing',
          totalAmount: 215,
          estimatedDeliveryMinutes: 14,
          deliveryAddress: 'Powai, Mumbai',
          items: [{ name: 'Potato', quantity: 2, unit: '/ 1 kg' }],
          createdAt: new Date().toISOString(),
        },
      ],
    });
    const confirmedOrder = assistantModule.generateGroundedReply('track FM-TEST1234', authedStore);
    assert.strictEqual(confirmedOrder.intent, 'order_status');
    assert.strictEqual(confirmedOrder.orders.length, 1);
    assert.ok(confirmedOrder.reply.includes('Packing'));
    assert.ok(confirmedOrder.reply.includes('FM-TEST1234'));
  });

  await t.test('Rule 8 & 9: medical/allergy disclaimer and shopping-only guard', () => {
    const store = createSampleStoreData();

    const medical = assistantModule.generateGroundedReply('I have diabetes and milk allergy, what cures it?', store);
    assert.strictEqual(medical.intent, 'medical_safety');
    assert.ok(medical.reply.toLowerCase().includes('check the product label'));
    assert.ok(medical.reply.toLowerCase().includes('consult a doctor'));

    const offTopic = assistantModule.generateGroundedReply('What is the weather and IPL cricket score today?', store);
    assert.strictEqual(offTopic.intent, 'off_topic');
    assert.ok(offTopic.reply.toLowerCase().includes('freshmart'));
  });

  await t.test('Order history recommendations and verified delivery ETA bounds', () => {
    assert.strictEqual(securityModule.estimateDeliveryMinutes(0), 10);
    assert.strictEqual(securityModule.estimateDeliveryMinutes(3), 20);
    assert.strictEqual(securityModule.estimateDeliveryMinutes(15), 68);

    // Unauthenticated or no history -> must never fabricate past-order recommendations
    const guestStore = createSampleStoreData({ isAuthenticated: false, orders: [] });
    const guestRecs = assistantModule.buildOrderRecommendations(guestStore, 4);
    assert.strictEqual(guestRecs.hasHistory, false);
    assert.strictEqual(guestRecs.recommendations.length, 0);

    const guestChatRec = assistantModule.generateGroundedReply('Recommend items from my past orders', guestStore);
    assert.strictEqual(guestChatRec.intent, 'recommendations');
    assert.strictEqual(guestChatRec.products.length, 0);

    // Authenticated with past orders -> repeat in-stock + favorite category items only
    const historyStore = createSampleStoreData({
      isAuthenticated: true,
      orders: [
        {
          orderId: 'FM-OLD1',
          status: 'Delivered',
          totalAmount: 190,
          estimatedDeliveryMinutes: 15,
          deliveryAddress: 'Powai, Mumbai',
          items: [
            { name: 'Potato', quantity: 2, unit: '/ 1 kg' },
            { name: 'Dragon Fruit', quantity: 1, unit: '/ 1 pc' },
          ],
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          orderId: 'FM-ACTIVE1',
          status: 'Out for Delivery',
          totalAmount: 155,
          estimatedDeliveryMinutes: 16,
          deliveryAddress: 'Powai, Mumbai',
          items: [{ name: 'Potato', quantity: 1, unit: '/ 1 kg' }],
          createdAt: new Date().toISOString(),
        },
      ],
    });

    const recResult = assistantModule.buildOrderRecommendations(historyStore, 4);
    assert.strictEqual(recResult.hasHistory, true);
    assert.strictEqual(recResult.recommendations[0].id, 'prod-potato');
    assert.ok(recResult.recommendations.every((p) => p.inStock && p.stock > 0));
    assert.ok(!recResult.recommendations.some((p) => p.id === 'prod-dragon'));

    const chatRecs = assistantModule.generateGroundedReply('Recommend items from my past orders', historyStore);
    assert.strictEqual(chatRecs.intent, 'recommendations');
    assert.ok(chatRecs.products.length >= 1 && chatRecs.products.length <= 4);
    assert.strictEqual(chatRecs.products[0].id, 'prod-potato');

    // Active order ETA reported directly from confirmed D1 order
    const etaActive = assistantModule.generateGroundedReply('What is my estimated delivery time?', historyStore);
    assert.strictEqual(etaActive.intent, 'delivery_policy');
    assert.ok(etaActive.reply.includes('16 mins'));
    assert.ok(etaActive.reply.includes('FM-ACTIVE1'));

    // Without active order, reports verified 10-68 mins range from Powai hub
    const etaGeneral = assistantModule.generateGroundedReply('What is the estimated delivery time?', guestStore);
    assert.strictEqual(etaGeneral.intent, 'delivery_policy');
    assert.ok(etaGeneral.reply.includes('10–68 mins'));
  });
});
