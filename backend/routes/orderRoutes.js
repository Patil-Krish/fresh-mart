const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { optionalAuth, requireAuth } = require("../middleware/auth");
const { rateLimiter } = require("../middleware/security");

router.get("/api/geocode", rateLimiter(30, 5 * 60 * 1000), requireAuth, orderController.geocodeAddress);
router.get("/api/route", rateLimiter(60, 5 * 60 * 1000), requireAuth, orderController.getRoutePath);
router.post("/api/coupons/validate", rateLimiter(30, 5 * 60 * 1000), orderController.validateCoupon);
router.post("/api/orders", rateLimiter(20, 10 * 60 * 1000), requireAuth, orderController.createOrder);
router.get("/api/orders", requireAuth, orderController.getUserOrders);
router.get("/api/orders/:orderId", requireAuth, orderController.getOrderById);
router.get("/api/orders/:orderId/stream", orderController.streamOrderTracking);
router.post("/api/orders/:orderId/location", rateLimiter(60, 60 * 1000), requireAuth, orderController.updateRiderLocation);

module.exports = router;
