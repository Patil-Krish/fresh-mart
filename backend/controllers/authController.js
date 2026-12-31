const mongoose = require("mongoose");
const User = require("../models/User");
const LoginAttempt = require("../models/LoginAttempt");
const { hashPassword, encryptPasswordHash, verifyPassword, generateToken, blindIndex, encryptField, decryptField } = require("../middleware/auth");
const { checkRequestRegion, isAllowedRegionalPhone, REGION_RESTRICTED_MESSAGE } = require("../middleware/security");
const { isConnected } = require("../config/db");

// 1. User Registration (Signup)
async function signup(req, res, next) {
  try {
    const { name, email, password, phone, address } = req.body;

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    const cleanName = name.trim().slice(0, 60);
    const normalizedEmail = email.trim().toLowerCase().slice(0, 100);
    if (cleanName.length < 2) {
      return res.status(400).json({ success: false, message: "Name must be at least 2 characters long" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    if (password.trim().length < 8 || password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be 8 to 128 non-blank characters long",
      });
    }

    const region = checkRequestRegion(req);
    if (!region.allowed) {
      return res.status(403).json({
        success: false,
        code: "REGION_RESTRICTED",
        country: region.country,
        message: REGION_RESTRICTED_MESSAGE,
      });
    }

    if (req.body?.phone !== undefined && req.body?.phone !== null && !isAllowedRegionalPhone(req.body.phone)) {
      return res.status(400).json({
        success: false,
        message:
          "Only India (+91) and nearby South Asian (+977, +975, +880, +94, +960, +95, +92) or local phone numbers are accepted.",
      });
    }

    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const emailHash = blindIndex(normalizedEmail);
    const existingUser = await User.findOne({ $or: [{ emailHash }, { email: normalizedEmail }] });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "An account with this email already exists" });
    }

    const hashedPassword = encryptPasswordHash(password);
    const newUser = await User.create({
      name: cleanName,
      email: encryptField(normalizedEmail),
      emailHash,
      password: hashedPassword,
      phone: encryptField(phone ? String(phone).trim() : ""),
      address: encryptField(address ? String(address).trim() : ""),
      role: "user"
    });

    const token = generateToken({
      id: newUser._id.toString(),
      email: normalizedEmail,
      name: newUser.name,
      role: newUser.role
    });

    const { recordActivity } = require("./activityController");
    await recordActivity(req, "USER_SIGNUP", {
      name: newUser.name,
      emailHash
    }, { id: newUser._id.toString(), email: emailHash });

    return res.status(201).json({
      success: true,
      message: "Account created successfully with encrypted credentials!",
      token,
      user: newUser.toSessionObject()
    });
  } catch (err) {
    next(err);
  }
}

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

// 2. User Login (Persistent MongoDB lockout + AES-GCM encrypted password hash)
async function login(req, res, next) {
  try {
    const { email, userId, password } = req.body;
    const rawIdentifier = email ?? userId;
    if (typeof rawIdentifier !== "string" || typeof password !== "string" || !rawIdentifier.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email or User ID and password are required" });
    }

    const cleanIdentifier = rawIdentifier.trim().slice(0, 100);
    const normalizedEmail = cleanIdentifier.toLowerCase();
    const isEmailLogin = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    const isHexIdLogin = /^[0-9a-f]{24}$/i.test(cleanIdentifier) && mongoose.isValidObjectId(cleanIdentifier);
    if (!isEmailLogin && !isHexIdLogin) {
      return res.status(400).json({ success: false, message: "Invalid email or User ID format" });
    }

    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const emailHash = isEmailLogin ? blindIndex(normalizedEmail) : "";
    const attemptKey = isEmailLogin ? emailHash : blindIndex(`id:${normalizedEmail}`);
    const nowMs = Date.now();
    const existingAttempt = await LoginAttempt.findOne({ emailHash: attemptKey }).lean();
    if (existingAttempt && existingAttempt.lockedUntil && new Date(existingAttempt.lockedUntil).getTime() > nowMs) {
      const retryAfterSeconds = Math.max(1, Math.ceil((new Date(existingAttempt.lockedUntil).getTime() - nowMs) / 1000));
      const waitMins = Math.ceil(retryAfterSeconds / 60);
      res.setHeader("Retry-After", String(retryAfterSeconds));
      return res.status(429).json({
        success: false,
        locked: true,
        attemptsRemaining: 0,
        maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
        retryAfterSeconds,
        message: `Account temporarily locked due to ${MAX_FAILED_LOGIN_ATTEMPTS} wrong password attempts. Try again in ${waitMins} minute${waitMins === 1 ? "" : "s"}.`
      });
    }

    const foundUser = isEmailLogin
      ? await User.findOne({ $or: [{ emailHash }, { email: normalizedEmail }] })
      : await User.findById(normalizedEmail);
    if (!foundUser || !verifyPassword(String(password), foundUser.password)) {
      const prevAttemptMs = existingAttempt?.lastAttemptAt ? new Date(existingAttempt.lastAttemptAt).getTime() : 0;
      const prevLockExpired = existingAttempt?.lockedUntil ? new Date(existingAttempt.lockedUntil).getTime() <= nowMs : false;
      const windowExpired = !existingAttempt || nowMs - prevAttemptMs > LOGIN_LOCKOUT_MS || prevLockExpired;
      const nextCount = (windowExpired ? 0 : existingAttempt.failedCount) + 1;
      const locked = nextCount >= MAX_FAILED_LOGIN_ATTEMPTS;
      await LoginAttempt.findOneAndUpdate(
        { emailHash: attemptKey },
        {
          $set: {
            failedCount: nextCount,
            lockedUntil: locked ? new Date(nowMs + LOGIN_LOCKOUT_MS) : null,
            lastAttemptAt: new Date(nowMs)
          }
        },
        { upsert: true }
      );
      if (locked) {
        const retryAfterSeconds = Math.ceil(LOGIN_LOCKOUT_MS / 1000);
        res.setHeader("Retry-After", String(retryAfterSeconds));
        return res.status(429).json({
          success: false,
          locked: true,
          attemptsRemaining: 0,
          maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
          retryAfterSeconds,
          message: `Too many wrong password attempts (${MAX_FAILED_LOGIN_ATTEMPTS}/${MAX_FAILED_LOGIN_ATTEMPTS}). Account login is locked for 15 minutes.`
        });
      }
      const attemptsRemaining = MAX_FAILED_LOGIN_ATTEMPTS - nextCount;
      return res.status(401).json({
        success: false,
        locked: false,
        attemptsRemaining,
        maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
        message: `Invalid credentials. ${attemptsRemaining} ${attemptsRemaining === 1 ? "attempt" : "attempts"} remaining before temporary lockout.`
      });
    }

    await LoginAttempt.deleteOne({ emailHash: attemptKey });

    // Automatically upgrade bare pbkdf2$ passwords & unencrypted PII fields to enc:v1: AES-256-GCM on login
    let needsSave = false;
    if (!foundUser.password.startsWith("enc:v1:")) {
      foundUser.password = encryptPasswordHash(String(password));
      needsSave = true;
    }
    const resolvedPlainEmail = (decryptField(foundUser.email) || normalizedEmail).trim().toLowerCase();
    const resolvedEmailHash = blindIndex(resolvedPlainEmail);
    if (!foundUser.emailHash || !foundUser.email.startsWith("enc:v1:")) {
      foundUser.email = encryptField(resolvedPlainEmail);
      foundUser.emailHash = resolvedEmailHash;
      if (foundUser.phone && !foundUser.phone.startsWith("enc:v1:")) foundUser.phone = encryptField(foundUser.phone);
      if (foundUser.address && !foundUser.address.startsWith("enc:v1:")) foundUser.address = encryptField(foundUser.address);
      needsSave = true;
    }
    if (needsSave) {
      await foundUser.save();
    }

    const plainEmail = decryptField(foundUser.email) || resolvedPlainEmail;
    const token = generateToken({
      id: foundUser._id.toString(),
      email: plainEmail,
      name: foundUser.name,
      role: foundUser.role || "user"
    });

    const { recordActivity } = require("./activityController");
    await recordActivity(req, "USER_LOGIN", {
      name: foundUser.name,
      emailHash: resolvedEmailHash
    }, { id: foundUser._id.toString(), email: resolvedEmailHash });

    return res.json({
      success: true,
      message: "Login successful!",
      token,
      user: foundUser.toSessionObject()
    });
  } catch (err) {
    next(err);
  }
}

// 3. User Profile Session Check
async function getProfile(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Session expired or invalid" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

// 4. Update Profile
async function updateProfile(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const { name, phone, address } = req.body;
    if (phone !== undefined && !isAllowedRegionalPhone(phone)) {
      return res.status(400).json({
        success: false,
        message:
          "Only India (+91) and nearby South Asian (+977, +975, +880, +94, +960, +95, +92) or local phone numbers are accepted.",
      });
    }
    const updates = {};
    // role, email, and password cannot be changed through this endpoint
    if (name) updates.name = String(name).trim().slice(0, 60);
    if (phone !== undefined) updates.phone = encryptField(String(phone).trim().slice(0, 20));
    if (address !== undefined) updates.address = encryptField(String(address).trim().slice(0, 300));

    const updatedUser = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true });
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully!",
      user: updatedUser.toSafeObject()
    });
  } catch (err) {
    next(err);
  }
}

async function deleteAccount(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }
    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const Order = require("../models/Order");
    // Anonymise personal data on historical orders while keeping order records for accounting
    await Order.updateMany(
      { $or: [{ userId: req.user.id }, { userEmail: req.user.email }] },
      {
        $set: {
          userId: "deleted-user",
          userEmail: "deleted@anonymized.local",
          customerName: "Deleted User",
          customerPhone: "",
          deliveryAddress: "Removed per user deletion request"
        }
      }
    );

    const deleted = await User.findByIdAndDelete(req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({
      success: true,
      message: "Your account and personal data have been deleted."
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  signup,
  login,
  getProfile,
  updateProfile,
  deleteAccount
};
