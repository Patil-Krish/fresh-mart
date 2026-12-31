const crypto = require("crypto");
const User = require("../models/User");

const EXAMPLE_JWT_SECRET = "freshmart_jwt_super_secure_vault_key_2026";
const PLACEHOLDER_JWT_SECRET = "replace_with_a_long_random_secret_at_least_32_chars";

function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === EXAMPLE_JWT_SECRET || secret === PLACEHOLDER_JWT_SECRET || secret.length < 32) {
    throw new Error(
      "FATAL: JWT_SECRET is missing, too short (< 32 chars), or still set to the default/example value. Set a unique strong secret in backend/.env."
    );
  }
  return secret;
}

const JWT_SECRET = resolveJwtSecret();
const FIELD_ENC_KEY = process.env.DATA_ENCRYPTION_KEY && process.env.DATA_ENCRYPTION_KEY.length >= 32
  ? crypto.createHash("sha256").update(process.env.DATA_ENCRYPTION_KEY).digest()
  : crypto.createHmac("sha256", JWT_SECRET).update("freshmart-field-encryption-v1").digest();

function blindIndex(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "";
  return crypto.createHmac("sha256", FIELD_ENC_KEY).update(normalized).digest("hex");
}

function encryptField(plaintext) {
  const text = String(plaintext || "");
  if (!text) return "";
  if (text.startsWith("enc:v1:")) return text;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", FIELD_ENC_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

function decryptField(stored) {
  const text = String(stored || "");
  if (!text || !text.startsWith("enc:v1:")) return text;
  const parts = text.split(":");
  if (parts.length !== 5) return "";
  try {
    const iv = Buffer.from(parts[2], "hex");
    const tag = Buffer.from(parts[3], "hex");
    const data = Buffer.from(parts[4], "hex");
    const decipher = crypto.createDecipheriv("aes-256-gcm", FIELD_ENC_KEY, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `pbkdf2$100000$${salt}$${hash}`;
}

function encryptPasswordHash(password) {
  return encryptField(hashPassword(password));
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof password !== "string" || typeof storedHash !== "string") return false;

  const effectiveHash = storedHash.startsWith("enc:v1:") ? decryptField(storedHash) : storedHash;
  if (!effectiveHash || !effectiveHash.startsWith("pbkdf2$")) {
    return false;
  }

  const parts = effectiveHash.split("$");
  if (parts.length !== 4) return false;

  const iterations = parseInt(parts[1], 10);
  const salt = parts[2];
  const originalHash = parts[3];
  if (!iterations || !salt || !originalHash) return false;

  const derivedHash = crypto.pbkdf2Sync(password, salt, iterations, 64, "sha512").toString("hex");
  const originalBuf = Buffer.from(originalHash, "hex");
  const derivedBuf = Buffer.from(derivedHash, "hex");
  if (originalBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(originalBuf, derivedBuf);
}

function generateToken(payloadObj) {
  const payload = Buffer.from(
    JSON.stringify({
      ...payloadObj,
      expires: Date.now() + 14 * 24 * 60 * 60 * 1000
    })
  ).toString("base64url");
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

function verifyAuthToken(token) {
  if (!token || !token.includes(".")) return null;
  const lastDot = token.lastIndexOf(".");
  const payloadBase64 = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  const expectedSignature = crypto.createHmac("sha256", JWT_SECRET).update(payloadBase64).digest("hex");

  try {
    const sigBuf = Buffer.from(signature, "hex");
    const expectedBuf = Buffer.from(expectedSignature, "hex");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
  } catch {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString());
    if (Date.now() > payload.expires) return null;
    return payload;
  } catch {
    return null;
  }
}

function readBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  return authHeader.replace(/^Bearer\s+/i, "").trim();
}

function optionalAuth(req, res, next) {
  req.user = verifyAuthToken(readBearerToken(req));
  next();
}

async function requireAuth(req, res, next) {
  try {
    const payload = verifyAuthToken(readBearerToken(req));
    if (!payload || !payload.id) {
      return res.status(401).json({ success: false, message: "Authentication required. Please log in." });
    }
    const { isConnected } = require("../config/db");
    if (isConnected()) {
      const user = await User.findById(payload.id).select("role email name").lean();
      if (!user) {
        return res.status(401).json({ success: false, message: "Session expired or invalid" });
      }
      req.user = {
        ...payload,
        role: user.role || "user"
      };
    } else {
      req.user = payload;
    }
    next();
  } catch (err) {
    next(err);
  }
}

async function requireAdmin(req, res, next) {
  try {
    const payload = verifyAuthToken(readBearerToken(req));
    if (!payload || !payload.id) {
      return res.status(401).json({ success: false, message: "Admin authentication required" });
    }

    const user = await User.findById(payload.id).select("role email name").lean();
    if (!user || user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Access denied. Administrator privileges required." });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: "admin"
    };
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  hashPassword,
  encryptPasswordHash,
  verifyPassword,
  generateToken,
  verifyAuthToken,
  optionalAuth,
  requireAuth,
  requireAdmin,
  blindIndex,
  encryptField,
  decryptField
};
