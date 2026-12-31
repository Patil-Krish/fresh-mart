const ActivityLog = require("../models/ActivityLog");

const ALLOWED_CLIENT_ACTIONS = new Set([
  "CART_ADD",
  "CART_REMOVE",
  "SEARCH",
  "VIEW_PRODUCT",
  "VIEW_PAGE"
]);

async function recordActivity(req, action, details = {}, customUser = null) {
  try {
    const { blindIndex } = require("../middleware/auth");
    const user = customUser || req.user;
    const userId = user ? (user.id || user._id?.toString() || "guest") : "guest";
    const rawEmail = user ? user.email : "";
    const userEmail = rawEmail
      ? (rawEmail.length === 64 && /^[a-f0-9]+$/.test(rawEmail) ? rawEmail : blindIndex(rawEmail))
      : "guest";

    const ipAddress = req.ip || req.socket?.remoteAddress || "unknown";
    const userAgent = req.headers["user-agent"] || "";

    await ActivityLog.create({
      userId,
      userEmail,
      action: String(action).slice(0, 60),
      details: details && typeof details === "object" ? details : {},
      ipAddress: String(ipAddress).slice(0, 45),
      userAgent: String(userAgent).slice(0, 250)
    });
  } catch (err) {
    console.warn("[FreshMart Activity Logger] Non-blocking log warning:", err.message);
  }
}

async function logClientActivity(req, res) {
  try {
    const { action, details } = req.body;
    if (!action || !ALLOWED_CLIENT_ACTIONS.has(String(action))) {
      return res.status(400).json({ success: false, message: "Invalid action" });
    }

    const safeDetails = {};
    if (details && typeof details === "object" && !Array.isArray(details)) {
      for (const [key, value] of Object.entries(details).slice(0, 12)) {
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
          safeDetails[String(key).slice(0, 40)] = typeof value === "string" ? value.slice(0, 200) : value;
        }
      }
    }
    await recordActivity(req, action, safeDetails);
    return res.status(201).json({ success: true, message: "Activity logged to database" });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Could not log activity" });
  }
}

async function getRecentActivities(req, res) {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const filter = {};

    const { blindIndex } = require("../middleware/auth");
    if (req.query.action) filter.action = String(req.query.action).slice(0, 60);
    if (req.query.email) {
      const cleanEmail = String(req.query.email).trim().toLowerCase().slice(0, 100);
      const emailHash = cleanEmail === "guest" ? "guest" : blindIndex(cleanEmail);
      filter.userEmail = { $in: [emailHash, cleanEmail] };
    }

    const logs = await ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({
      success: true,
      count: logs.length,
      activities: logs
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Could not load activities" });
  }
}

module.exports = {
  recordActivity,
  logClientActivity,
  getRecentActivities
};
