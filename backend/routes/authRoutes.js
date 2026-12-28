const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { rateLimiter } = require("../middleware/security");

// Public endpoints with rate-limiting
router.post("/signup", rateLimiter(8, 15 * 60 * 1000), authController.signup);
router.post("/login", rateLimiter(10, 15 * 60 * 1000), authController.login);

// Authenticated user profile routes
router.get("/api/me", requireAuth, authController.getProfile);
router.put("/api/me", requireAuth, authController.updateProfile);
router.delete("/api/me", requireAuth, authController.deleteAccount);

// Public/User Activity Logging Endpoint
const activityController = require("../controllers/activityController");
router.post("/api/activity", rateLimiter(40), requireAuth, activityController.logClientActivity);

module.exports = router;
