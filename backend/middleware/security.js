const rateLimitMap = new Map();

function clientIp(req) {
  if (process.env.TRUST_PROXY === "1") {
    return req.headers["cf-connecting-ip"] ||
      (req.headers["x-forwarded-for"] ? req.headers["x-forwarded-for"].split(",")[0].trim() : null) ||
      req.ip ||
      "client";
  }
  return req.ip || req.socket?.remoteAddress || "client";
}

function rateLimiter(maxRequests = 40, windowMs = 5 * 60 * 1000) {
  return (req, res, next) => {
    const ip = clientIp(req);
    const bucket = `${ip}|${req.method}|${req.path}`;
    const now = Date.now();
    const record = rateLimitMap.get(bucket) || { count: 0, resetTime: now + windowMs };

    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
    } else {
      record.count += 1;
    }

    rateLimitMap.set(bucket, record);

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please slow down and try again shortly.",
      });
    }
    next();
  };
}

function sanitizeInput(obj) {
  if (!obj || typeof obj !== "object") return obj;

  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
    } else if (typeof obj[key] === "object") {
      sanitizeInput(obj[key]);
    }
  }
  return obj;
}

function noSqlSanitizer(req, res, next) {
  if (req.body) sanitizeInput(req.body);
  if (req.query) sanitizeInput(req.query);
  if (req.params) sanitizeInput(req.params);
  next();
}

function securityHeaders(req, res, next) {
  res.removeHeader("X-Powered-By");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "0");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  res.setHeader("Content-Security-Policy", "default-src 'self'; img-src 'self' data: https: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  }
  next();
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 80);
}

const ALLOWED_REGION_COUNTRIES = new Set([
  "IN", // India
  "NP", // Nepal
  "BT", // Bhutan
  "BD", // Bangladesh
  "LK", // Sri Lanka
  "MV", // Maldives
  "MM", // Myanmar
  "PK", // Pakistan
]);

const REGION_RESTRICTED_MESSAGE =
  "FreshMart registration is only available in India and nearby South Asian countries.";

/**
 * Checks proxy/edge country header (`cf-ipcountry` or `x-country-code`).
 * When no country header is present (direct local dev / tests), resolves to
 * `LOCAL` and allows; explicit non-regional codes are blocked.
 */
function checkRequestRegion(req) {
  const raw = req?.headers?.["cf-ipcountry"] ?? req?.headers?.["x-country-code"];
  const country = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  if (!country) {
    return { allowed: true, country: "LOCAL" };
  }
  return {
    allowed: ALLOWED_REGION_COUNTRIES.has(country),
    country,
  };
}

/**
 * Validates optional phone numbers against India (+91) and neighboring South
 * Asian dial codes (+977, +975, +880, +94, +960, +95, +92) or local 7-11 digits.
 */
function isAllowedRegionalPhone(rawPhone) {
  if (rawPhone === undefined || rawPhone === null) return true;
  if (typeof rawPhone !== "string") return false;
  const trimmed = rawPhone.trim();
  if (!trimmed) return true;

  let compact = trimmed.replace(/[\s\-().]/g, "");
  if (compact.startsWith("00")) {
    compact = `+${compact.slice(2)}`;
  }

  if (compact.startsWith("+")) {
    return /^\+(91|977|975|880|94|960|95|92)\d{7,12}$/.test(compact);
  }

  return /^(?:91\d{10}|0?\d{7,10})$/.test(compact);
}

module.exports = {
  rateLimiter,
  noSqlSanitizer,
  securityHeaders,
  escapeRegex,
  ALLOWED_REGION_COUNTRIES,
  REGION_RESTRICTED_MESSAGE,
  checkRequestRegion,
  isAllowedRegionalPhone,
};
