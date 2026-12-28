const mongoose = require("mongoose");
const Product = require("../models/Product");
const { isConnected } = require("../config/db");
const { escapeRegex } = require("../middleware/security");
const { getWebBrowserProductImage } = require("../scripts/web-product-images");

// In-Memory Catalog Cache for extreme concurrency and rush resilience
let catalogCache = null;
let catalogCacheTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 60 seconds TTL

function invalidateCatalogCache() {
  catalogCache = null;
  catalogCacheTime = 0;
}

// 1. Get Products with Advanced Filters, Text Search, Stock Filtering and Sort Options
async function getProducts(req, res, next) {
  try {
    const { category, search, sort, inStockOnly, minPrice, maxPrice, limit = 0, page = 1 } = req.query;

    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily offline" });
    }

    // Fast Path: If default query (no search/filter/limit), serve from in-memory cache
    const isDefaultQuery = (!category || category === "all") &&
      (!search || !search.trim()) &&
      !inStockOnly &&
      minPrice === undefined &&
      maxPrice === undefined &&
      (!limit || Number(limit) === 0) &&
      (!sort || sort === "featured");

    const now = Date.now();
    if (isDefaultQuery && catalogCache && (now - catalogCacheTime < CACHE_TTL_MS)) {
      res.setHeader("X-Cache", "HIT");
      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
      return res.json(catalogCache);
    }

    const query = {};

    if (category && category !== "all") {
      query.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { origin: regex },
        { offer: regex }
      ];
    }

    if (inStockOnly === "true") {
      query.inStock = true;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
    }

    let queryExec = Product.find(query).select("name category price oldPrice unit image rating offer stock inStock description origin");

    // Sorting
    switch (sort) {
      case "price-low":
        queryExec = queryExec.sort({ price: 1 });
        break;
      case "price-high":
        queryExec = queryExec.sort({ price: -1 });
        break;
      case "rating":
        queryExec = queryExec.sort({ rating: -1 });
        break;
      case "name":
        queryExec = queryExec.sort({ name: 1 });
        break;
      default:
        queryExec = queryExec.sort({ createdAt: -1 });
    }

    const parsedLimit = Number(limit);
    if (parsedLimit > 0) {
      const parsedPage = Math.max(1, Number(page));
      queryExec = queryExec.skip((parsedPage - 1) * parsedLimit).limit(parsedLimit);
    }

    const rawProducts = await queryExec.lean().exec();
    const products = rawProducts.map(p => {
      let img = p.image;
      if (!img || img.includes("loremflickr.com") || img.includes("freshmart-logo.svg")) {
        img = getWebBrowserProductImage(p.name, p.category);
      }
      if (img && img.startsWith("image/")) {
        img = `/${img}`;
      }
      return { ...p, image: img };
    });
    const totalCount = await Product.countDocuments(query);

    const responsePayload = {
      success: true,
      count: products.length,
      totalCount,
      products,
      db: "mongodb"
    };

    if (isDefaultQuery) {
      catalogCache = responsePayload;
      catalogCacheTime = Date.now();
      res.setHeader("X-Cache", "MISS");
      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
    }

    return res.json(responsePayload);
  } catch (err) {
    next(err);
  }
}

// 2. Get Single Product by ID
async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }
    const product = await Product.findById(id).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (!product.image || product.image.includes("loremflickr.com") || product.image.includes("freshmart-logo.svg")) {
      product.image = getWebBrowserProductImage(product.name, product.category);
    }
    if (product.image && product.image.startsWith("image/")) {
      product.image = `/${product.image}`;
    }

    return res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
}

// 3. Admin: Add New Product (Secured & Validated)
async function createProduct(req, res, next) {
  try {
    const { name, category, price, oldPrice, unit, image, rating, offer, stock, inStock, description, origin } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ success: false, message: "Valid product name is required" });
    }

    const validCategories = ["vegetable", "fruit", "dairy", "drinks", "snack", "dessert"];
    const normalizedCategory = String(category || "").toLowerCase().trim();
    if (!validCategories.includes(normalizedCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${validCategories.join(", ")}`
      });
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({ success: false, message: "Valid positive price is required" });
    }

    const cleanName = String(name).trim().slice(0, 100);
    const cleanImage = typeof image === "string" && image.trim() ? image.trim() : "image/freshmart-logo.svg";

    const newProduct = await Product.create({
      name: cleanName,
      category: normalizedCategory,
      price: Math.round(numPrice * 100) / 100,
      oldPrice: oldPrice ? Math.max(0, Number(oldPrice)) : null,
      unit: unit ? String(unit).slice(0, 20) : "/ kg",
      image: cleanImage,
      rating: String(rating || "4.8").slice(0, 5),
      offer: offer ? String(offer).trim().slice(0, 40) : "",
      stock: stock !== undefined ? Math.max(0, Number(stock)) : 50,
      inStock: inStock !== undefined ? Boolean(inStock) : true,
      description: description ? String(description).trim().slice(0, 500) : "Fresh premium quality grocery product.",
      origin: origin ? String(origin).trim().slice(0, 100) : "Certified Organic Farm"
    });

    const { recordActivity } = require("./activityController");
    await recordActivity(req, "ADMIN_ACTION", {
      actionType: "CREATE_PRODUCT",
      productId: newProduct._id,
      productName: newProduct.name
    });

    // Invalidate cached catalog so customers immediately see new inventory
    invalidateCatalogCache();

    return res.status(201).json({
      success: true,
      message: "Product added to MongoDB successfully with strict validation!",
      product: newProduct
    });
  } catch (err) {
    next(err);
  }
}

// 4. Admin: Update Product
async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const allowed = ["name", "category", "price", "oldPrice", "unit", "image", "rating", "offer", "stock", "inStock", "description", "origin"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    // Automatically synchronize inStock boolean with stock count if provided
    if (updates.stock !== undefined) {
      updates.stock = Math.max(0, Number(updates.stock));
      if (updates.inStock === undefined) {
        updates.inStock = updates.stock > 0;
      }
    }

    const updated = await Product.findByIdAndUpdate(id, { $set: updates }, { returnDocument: "after" });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Invalidate cached catalog so changes reflect immediately
    invalidateCatalogCache();

    return res.json({
      success: true,
      message: "Product updated successfully!",
      product: updated
    });
  } catch (err) {
    next(err);
  }
}

// 5. Admin: Delete Product
async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Invalidate cached catalog
    invalidateCatalogCache();

    return res.json({ success: true, message: `Product "${deleted.name}" deleted from MongoDB` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
