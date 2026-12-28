const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { optionalAuth } = require("../middleware/auth");

// Public Catalog Routes
router.get("/api/products", optionalAuth, productController.getProducts);
router.get("/api/products/:id", productController.getProductById);

module.exports = router;
