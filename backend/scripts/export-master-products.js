require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { connectDB } = require("../db");
const Product = require("../models/Product");
const fs = require("fs");
const path = require("path");

async function exportMasterProducts() {
  await connectDB();
  const allProducts = await Product.find({}, { __v: 0 }).sort({ category: 1, name: 1 }).lean();
  console.log(`Found ${allProducts.length} total products in MongoDB.`);

  const outputPath = path.join(__dirname, "..", "..", "js", "products-data.js");
  
  const fileHeader = `/* ============================================================
   FreshMart — Master Consolidated Products Database (products-data.js)
   Contains ALL ${allProducts.length} products (previous + new additions)
   Single unified file source of truth for both browser & node.
   ============================================================ */\n\n`;

  const fileBody = `const ALL_FRESHMART_PRODUCTS = ${JSON.stringify(allProducts, null, 2)};\n\n` +
    `if (typeof window !== "undefined") {\n` +
    `  window.ALL_FRESHMART_PRODUCTS = ALL_FRESHMART_PRODUCTS;\n` +
    `}\n` +
    `if (typeof module !== "undefined" && module.exports) {\n` +
    `  module.exports = ALL_FRESHMART_PRODUCTS;\n` +
    `}\n`;

  fs.writeFileSync(outputPath, fileHeader + fileBody, "utf-8");
  console.log(`Saved master product file to: ${outputPath} (${(fs.statSync(outputPath).size / 1024).toFixed(1)} KB)`);
  process.exit(0);
}

exportMasterProducts();
