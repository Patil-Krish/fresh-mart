const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const productController = require("../controllers/productController");
const activityController = require("../controllers/activityController");
const { requireAdmin } = require("../middleware/auth");

router.get("/api/admin/dashboard", requireAdmin, adminController.getDashboardStats);
router.get("/api/admin/db-inspect", requireAdmin, adminController.getDatabaseInspection);
router.get("/api/admin/activities", requireAdmin, activityController.getRecentActivities);
router.get("/api/admin/orders", requireAdmin, adminController.getAllOrders);

router.patch("/api/admin/orders/:orderId/status", requireAdmin, adminController.updateOrderStatus);
router.delete("/api/admin/orders/:orderId", requireAdmin, adminController.deleteOrder);

router.post("/api/admin/products", requireAdmin, productController.createProduct);
router.patch("/api/admin/products/:id", requireAdmin, productController.updateProduct);
router.delete("/api/admin/products/:id", requireAdmin, productController.deleteProduct);

module.exports = router;
