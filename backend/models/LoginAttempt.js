const mongoose = require("mongoose");

const loginAttemptSchema = new mongoose.Schema({
  emailHash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  failedCount: {
    type: Number,
    required: true,
    default: 0
  },
  lockedUntil: {
    type: Date,
    default: null,
    index: true
  },
  lastAttemptAt: {
    type: Date,
    required: true,
    default: Date.now,
    expires: 86400
  }
});

module.exports = mongoose.models.LoginAttempt || mongoose.model("LoginAttempt", loginAttemptSchema);
