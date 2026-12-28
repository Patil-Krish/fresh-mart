const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// 1. Load products database
const products = require('../js/products-data.js');

// 2. Load and evaluate FreshAI in a sandbox
const aiCode = fs.readFileSync(path.join(__dirname, '../js/ai.js'), 'utf8');
const window = {};
const RECIPES = [
  {
    id: 'palak-paneer',
    title: 'Palak Paneer',
    category: 'main',
    ingredients: [{ name: 'Spinach' }, { name: 'Paneer Fresh' }],
    steps: ['Blanch spinach', 'Saute spices', 'Add paneer cubes']
  },
  {
    id: 'mango-lassi',
    title: 'Mango Lassi',
    category: 'smoothie',
    ingredients: [{ name: 'Mango' }, { name: 'Yogurt' }],
    steps: ['Blend mango with curd and cardamom', 'Serve chilled']
  }
];

eval(aiCode);
const FreshAI = window.FreshAI;

test('Catalog Data Integrity - 1,319 Products', async (t) => {
  await t.test('All products have valid ID, name, price, category, and image', () => {
    assert.strictEqual(products.length, 1319, 'Catalog should contain exactly 1,319 items');
    products.forEach((p, idx) => {
      assert.ok(p.name, `Product at index ${idx} missing name`);
      assert.ok(typeof p.price === 'number' && p.price > 0, `Product ${p.name} has invalid price`);
      assert.ok(p.category, `Product ${p.name} missing category`);
      assert.ok(p.image && !p.image.includes('freshmart-logo.svg'), `Product ${p.name} should have a real image`);
    });
  });

  await t.test('Image Uniqueness - Every single product has a distinct, unique image', () => {
    const seenImages = new Set();
    const duplicateList = [];
    products.forEach((p) => {
      if (seenImages.has(p.image)) {
        duplicateList.push({ name: p.name, image: p.image });
      }
      seenImages.add(p.image);
    });
    assert.strictEqual(duplicateList.length, 0, `Found duplicated images: ${JSON.stringify(duplicateList)}`);
    assert.strictEqual(seenImages.size, 1319, 'All 1,319 images must be unique');
  });
});

test('FreshAI Fuzzy Search & Typo Engine', async (t) => {
  await t.test('Levenshtein stringSimilarity matches correctly', () => {
    assert.strictEqual(FreshAI.stringSimilarity('apple', 'apple'), 1.0);
    assert.ok(FreshAI.stringSimilarity('aple', 'apple') >= 0.8, 'aple vs apple similarity should be >= 0.8');
    assert.ok(FreshAI.stringSimilarity('potat', 'potato') >= 0.8, 'potat vs potato similarity should be >= 0.8');
    assert.ok(FreshAI.stringSimilarity('bana', 'banana') >= 0.65, 'bana vs banana similarity should be >= 0.65');
  });

  await t.test('Phonetic and typo normalizer corrects common grocery misspellings', () => {
    assert.strictEqual(FreshAI.sanitizeFuzzyQuery('aloo'), 'potato');
    assert.strictEqual(FreshAI.sanitizeFuzzyQuery('tamatar'), 'tomato');
    assert.strictEqual(FreshAI.sanitizeFuzzyQuery('dahi'), 'curd');
    assert.strictEqual(FreshAI.sanitizeFuzzyQuery('panir'), 'paneer');
    assert.strictEqual(FreshAI.sanitizeFuzzyQuery('aple'), 'apple');
  });

  await t.test('scoreProductMatch assigns high scores for misspellings', () => {
    const scoreApple = FreshAI.scoreProductMatch('Apple Shimla Fresh', 'fruit', 'aple');
    assert.ok(scoreApple >= 30, `Score for aple should be >= 30 (got ${scoreApple})`);

    const scoreBanana = FreshAI.scoreProductMatch('Banana Robusta', 'fruit', 'bana');
    assert.ok(scoreBanana >= 30, `Score for bana should be >= 30 (got ${scoreBanana})`);

    const scorePaneer = FreshAI.scoreProductMatch('Paneer Fresh', 'dairy', 'paner');
    assert.ok(scorePaneer >= 30, `Score for paner should be >= 30 (got ${scorePaneer})`);
  });

  await t.test('Chatbot responds to misspelled queries with relevant products', () => {
    const sampleProducts = [
      { name: 'Apple Shimla Fresh', category: 'fruit', price: 120 },
      { name: 'Banana Robusta', category: 'fruit', price: 40 },
      { name: 'Paneer Fresh', category: 'dairy', price: 90 },
      { name: 'Potato Dum Aloo', category: 'vegetable', price: 30 }
    ];

    const testQueries = ['aple', 'bana', 'paner', 'potat'];
    testQueries.forEach((q) => {
      const resp = FreshAI.getBotResponse(q, sampleProducts, []);
      assert.ok(resp, `Response should exist for query ${q}`);
      assert.ok(resp.products && resp.products.length > 0, `Expected matched products for typo query "${q}"`);
    });
  });

  await t.test('Fuzzy recipe search finds Palak Paneer even with spelling mistakes', () => {
    const res = FreshAI.searchRecipes('palak paner');
    assert.ok(res.length > 0, 'Should find Palak Paneer with typo "paner"');
    assert.strictEqual(res[0].id, 'palak-paneer');
  });
});
