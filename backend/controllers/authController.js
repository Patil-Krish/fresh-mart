const User = require("../models/User");
const { hashPassword, verifyPassword, generateToken, blindIndex, encryptField, decryptField } = require("../middleware/auth");
const { isConnected } = require("../config/db");

// 1. User Registration (Signup)
async function signup(req, res, next) {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    const cleanName = String(name).trim().slice(0, 60);
    const normalizedEmail = String(email).trim().toLowerCase().slice(0, 100);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be 8 to 128 characters long",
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

    const hashedPassword = hashPassword(password);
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
const expressLoginAttempts = new Map();

// 2. User Login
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
    const isHexIdLogin = /^[0-9a-f]{24}$/i.test(cleanIdentifier);
    if (!isEmailLogin && !isHexIdLogin) {
      return res.status(400).json({ success: false, message: "Invalid email or User ID format" });
    }

    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const emailHash = isEmailLogin ? blindIndex(normalizedEmail) : "";
    const attemptKey = isEmailLogin ? emailHash : blindIndex(`id:${normalizedEmail}`);
    const nowMs = Date.now();
    const existingAttempt = expressLoginAttempts.get(attemptKey);
    if (existingAttempt && existingAttempt.lockedUntil > nowMs) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existingAttempt.lockedUntil - nowMs) / 1000));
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
      const windowExpired = !existingAttempt || nowMs - existingAttempt.lastAttemptAt > LOGIN_LOCKOUT_MS || (existingAttempt.lockedUntil && existingAttempt.lockedUntil <= nowMs);
      const nextCount = (windowExpired ? 0 : existingAttempt.failedCount) + 1;
      const locked = nextCount >= MAX_FAILED_LOGIN_ATTEMPTS;
      expressLoginAttempts.set(attemptKey, {
        failedCount: nextCount,
        lockedUntil: locked ? nowMs + LOGIN_LOCKOUT_MS : 0,
        lastAttemptAt: nowMs
      });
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

    expressLoginAttempts.delete(attemptKey);

    // Automatically upgrade legacy plaintext passwords & unencrypted fields on login
    let needsSave = false;
    if (!foundUser.password.startsWith("pbkdf2$")) {
      foundUser.password = hashPassword(String(password));
      needsSave = true;
    }
    if (!foundUser.emailHash || !foundUser.email.startsWith("enc:v1:")) {
      foundUser.email = encryptField(normalizedEmail);
      foundUser.emailHash = emailHash;
      if (foundUser.phone && !foundUser.phone.startsWith("enc:v1:")) foundUser.phone = encryptField(foundUser.phone);
      if (foundUser.address && !foundUser.address.startsWith("enc:v1:")) foundUser.address = encryptField(foundUser.address);
      needsSave = true;
    }
    if (needsSave) {
      await foundUser.save();
    }

    const plainEmail = decryptField(foundUser.email) || normalizedEmail;
    const token = generateToken({
      id: foundUser._id.toString(),
      email: plainEmail,
      name: foundUser.name,
      role: foundUser.role || "user"
    });

    const { recordActivity } = require("./activityController");
    await recordActivity(req, "USER_LOGIN", {
      name: foundUser.name,
      emailHash
    }, { id: foundUser._id.toString(), email: emailHash });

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
