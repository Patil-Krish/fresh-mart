import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { NORMALIZED_PRODUCTS } from '../../frontend/src/data/normalizedProducts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const require = createRequire(import.meta.url);
const { connectDB, isConnected } = require('../config/db');
const Product = require('../models/Product');

const RECIPE_EXTRAS = [
  { name: 'Amul Milk', price: 66, oldPrice: 70, unit: '/ 1L', category: 'dairy', image: '/image/fresh-milk.png', description: 'Fresh pasteurized full-cream Amul Milk.', inStock: true, stock: 80 },
  { name: 'Cardamom Elaichi', price: 95, oldPrice: 110, unit: '/ 50g', category: 'snack', image: '/image/badam-milk.png', description: 'Aromatic green cardamom pods (elaichi) for Indian sweets and curries.', inStock: true, stock: 60 },
  { name: 'Chocolate Ice Cream Tub', price: 220, oldPrice: 250, unit: '/ 700ml', category: 'dessert', image: '/image/ice cream- chocolate.png', description: 'Rich creamy Belgian chocolate ice cream family tub.', inStock: true, stock: 45 },
  { name: 'Roasted Salted Almonds', price: 185, oldPrice: 210, unit: '/ 200g', category: 'snack', image: '/image/badam-milk.png', description: 'Crunchy California almonds lightly roasted with sea salt.', inStock: true, stock: 55 },
  { name: 'Cream', price: 75, oldPrice: 85, unit: '/ 250ml', category: 'dairy', image: '/image/rasmalai-cream.png', description: 'Rich fresh dairy cooking and dessert cream.', inStock: true, stock: 70 },
];

async function run() {
  await connectDB();
  if (!isConnected()) {
    console.error('MongoDB is not connected.');
    process.exit(1);
  }

  const before = await Product.countDocuments();
  const targetNames = new Set();
  const ops = [];

  for (const p of NORMALIZED_PRODUCTS) {
    const v = p.variants?.[0] || {};
    const name = (p.baseName || p.name).trim();
    targetNames.add(name);
    ops.push({
      updateOne: {
        filter: mongoose.isValidObjectId(p._id)
          ? { _id: new mongoose.Types.ObjectId(p._id) }
          : { name },
        update: {
          $set: {
            name,
            category: p.category,
            price: v.price ?? p.price ?? 45,
            oldPrice: v.mrp ?? p.oldPrice ?? null,
            unit: v.unit ?? p.unit ?? '/ pack',
            image: p.imageUrl || p.image,
            rating: String(p.rating || '4.7'),
            offer: v.offer || p.offer || '',
            stock: v.stock ?? p.stock ?? 50,
            inStock: p.inStock !== false,
            description: p.description || 'Farm fresh high quality product.',
            origin: p.origin || 'Local Organic Farms',
          },
        },
        upsert: true,
      },
    });
  }

  for (const e of RECIPE_EXTRAS) {
    targetNames.add(e.name);
    ops.push({
      updateOne: {
        filter: { name: e.name },
        update: { $set: e },
        upsert: true,
      },
    });
  }

  const deleted = await Product.deleteMany({ name: { $nin: [...targetNames] } });
  await Product.bulkWrite(ops);
  await Product.syncIndexes();

  const after = await Product.countDocuments();
  console.log({ before, deleted: deleted.deletedCount, after, targetCount: targetNames.size });
  process.exit(0);
}

run().catch((err) => {
  console.error('Refresh error:', err);
  process.exit(1);
});
