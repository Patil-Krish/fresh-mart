const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: "guest",
      index: true
    },
    userEmail: {
      type: String,
      default: "guest@freshmart.com",
      index: true
    },
    action: {
      type: String,
      required: true,
      index: true,
      enum: [
        "USER_SIGNUP",
        "USER_LOGIN",
        "USER_LOGOUT",
        "LOGIN_FAILED",
        "LOGIN_BLOCKED_LOCKOUT",
        "PROFILE_UPDATE",
        "PRODUCT_VIEW",
        "CART_ADD",
        "CART_REMOVE",
        "SEARCH",
        "VIEW_PRODUCT",
        "VIEW_PAGE",
        "CART_ADD_ITEM",
        "CART_REMOVE_ITEM",
        "CART_CLEARED",
        "ORDER_PLACED",
        "ORDER_CANCELLED",
        "ORDER_TRACKED",
        "GPS_LOCATION_LOOKUP",
        "RECOMMENDATIONS",
        "CHAT_QUERY",
        "ADMIN_ACTION"
      ]
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    ipAddress: {
      type: String,
      default: "unknown"
    },
    userAgent: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Index for high-speed chronological lookups
activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.models.ActivityLog || mongoose.model("ActivityLog", activityLogSchema);
