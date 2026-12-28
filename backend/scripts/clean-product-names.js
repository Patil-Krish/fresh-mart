require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { connectDB } = require("../db");
const Product = require("../models/Product");

// Function to simplify verbose repetitive names down to concise, clean market titles
function simplifyProductName(fullName) {
  if (!fullName) return "";
  let name = String(fullName).trim();

  // Strip trailing parenthetical suffixes like (Select Grade A), (Standard Pack), (Mega Saver), etc.
  name = name.replace(/\s*\([^)]*\)\s*$/, "").trim();

  // Strip repetitive prefixes
  const prefixesToRemove = [
    /^Fresh Farm\s+/i,
    /^Organic Certified\s+/i,
    /^Hydroponic Premium\s+/i,
    /^Wholesale Value Pack\s+/i,
    /^Handpicked Daily\s+/i,
    /^Zero-Pesticide\s+/i
  ];

  for (const prefix of prefixesToRemove) {
    if (prefix.test(name)) {
      name = name.replace(prefix, "").trim();
      break;
    }
  }

  // Remove duplicate inner descriptors if too long
  if (name.length > 28) {
    name = name.replace(/\s+Leaves$/i, "")
      .replace(/\s+Organic$/i, "")
      .replace(/\s+Fresh$/i, "")
      .replace(/\s+Premium$/i, "")
      .trim();
  }

  return name || fullName;
}

async function cleanAllProductNames() {
  await connectDB();
  console.log("=================================================");
  console.log("   CLEANING PRODUCT NAMES TO CONCISE TITLES      ");
  console.log("=================================================");

  const allProducts = await Product.find({});
  console.log(`Analyzing ${allProducts.length} products in MongoDB...`);

  let updatedCount = 0;
  const nameOccurrences = new Map();

  for (const p of allProducts) {
    let clean = simplifyProductName(p.name);

    // If identical short name already used, distinguish with concise grade or origin
    const count = (nameOccurrences.get(clean.toLowerCase()) || 0) + 1;
    nameOccurrences.set(clean.toLowerCase(), count);

    let finalName = clean;
    if (count === 2) finalName = `${clean} (Organic)`;
    else if (count === 3) finalName = `${clean} (Hydro)`;
    else if (count === 4) finalName = `${clean} (Saver Pack)`;
    else if (count === 5) finalName = `${clean} (Select)`;
    else if (count > 5) finalName = `${clean} #${count}`;

    if (finalName !== p.name) {
      await Product.updateOne({ _id: p._id }, { $set: { name: finalName } });
      updatedCount++;
    }
  }

  console.log(`Updated ${updatedCount} products to clean, concise names in MongoDB!`);

  // Now re-export the master products-data.js file
  const updatedAll = await Product.find({}, { __v: 0 }).sort({ category: 1, name: 1 }).lean();
  const path = require("path");
  const fs = require("fs");
  const outputPath = path.join(__dirname, "..", "..", "js", "products-data.js");

  const fileHeader = `/* ============================================================
   FreshMart — Master Consolidated Products Database (products-data.js)
   Contains ALL ${updatedAll.length} products with clean, concise names
   Single unified file source of truth for both browser & node.
   ============================================================ */\n\n`;

  const fileBody = `const ALL_FRESHMART_PRODUCTS = ${JSON.stringify(updatedAll, null, 2)};\n\n` +
    `if (typeof window !== "undefined") {\n` +
    `  window.ALL_FRESHMART_PRODUCTS = ALL_FRESHMART_PRODUCTS;\n` +
    `}\n` +
    `if (typeof module !== "undefined" && module.exports) {\n` +
    `  module.exports = ALL_FRESHMART_PRODUCTS;\n` +
    `}\n`;

  fs.writeFileSync(outputPath, fileHeader + fileBody, "utf-8");
  console.log(`Refreshed master file: ${outputPath} (${(fs.statSync(outputPath).size / 1024).toFixed(1)} KB)`);
  process.exit(0);
}

cleanAllProductNames();
