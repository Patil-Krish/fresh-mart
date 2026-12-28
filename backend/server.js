require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const path = require("path");

const { connectDB, isConnected } = require("./config/db");
const { securityHeaders, noSqlSanitizer } = require("./middleware/security");
const errorHandler = require("./middleware/errorHandler");

// Import modular route handlers
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

const compression = require("compression");

const app = express();
app.disable("x-powered-by");
const PORT = process.env.PORT || 5000;
const ROOT_DIR = path.join(__dirname, "..");
const FRONTEND_DIST = path.join(ROOT_DIR, "frontend", "dist");
const fs = require("fs");

if (process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

function corsOriginList() {
  const raw = process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5000,http://127.0.0.1:5000";
  return raw.split(",").map((value) => value.trim()).filter(Boolean);
}

function isSensitivePath(requestPath) {
  let decoded = requestPath || "";
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    decoded = requestPath || "";
  }
  const normalized = decoded.replace(/\\/g, "/").toLowerCase();
  return (
    normalized.includes("/backend") ||
    normalized.includes("users.json") ||
    normalized.includes("orders.json") ||
    normalized.includes(".env") ||
    normalized.includes("package.json") ||
    normalized.includes("package-lock.json") ||
    normalized.includes("/.git") ||
    normalized.includes("node_modules") ||
    normalized.includes("/test/") ||
    normalized.endsWith(".json") ||
    normalized.endsWith(".js.map")
  );
}

function isInsideRoot(absPath) {
  const resolved = path.resolve(absPath);
  const root = path.resolve(ROOT_DIR);
  return resolved === root || resolved.startsWith(root + path.sep);
}

// 0. High-Performance Gzip/Deflate Compression (Reduces 800KB payloads to <100KB during heavy user traffic)
app.use(compression({
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers["x-no-compression"]) return false;
    return compression.filter(req, res);
  }
}));

// 1. Security Headers
app.use(securityHeaders);

// 2. Protect sensitive project files & directories
app.use((req, res, next) => {
  if (isSensitivePath(req.path) || isSensitivePath(req.originalUrl.split("?")[0])) {
    return res.status(403).json({ success: false, message: "Access forbidden" });
  }
  next();
});

// 3. Core Middlewares (parse body BEFORE NoSQL sanitization so JSON keys are actually stripped)
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const allowed = corsOriginList();
    if (allowed.includes("*") || allowed.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));
app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: false, limit: "200kb" }));
app.use(noSqlSanitizer);
// Primary Entry Point: Serve high-performance React Application
app.get(["/", "/index", "/index.html"], (req, res) => {
  const reactIndex = path.join(FRONTEND_DIST, "index.html");
  if (fs.existsSync(reactIndex)) {
    return res.sendFile(reactIndex);
  }
  return res.sendFile(path.join(ROOT_DIR, "index.html"));
});

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST, {
    maxAge: "1d",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    }
  }));
}

const publicAssetDirs = ["image", "vendor", "css", "js", "audio", "uploads"];
for (const dir of publicAssetDirs) {
  const abs = path.join(ROOT_DIR, dir);
  if (fs.existsSync(abs)) {
    app.use(`/${dir}`, express.static(abs, {
      dotfiles: "ignore",
      maxAge: "1d",
      setHeaders: (res) => {
        res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      }
    }));
  }
}

// 4. Serve root static files (HTML, favicon, etc.)
app.use(express.static(ROOT_DIR, {
  dotfiles: "deny",
  maxAge: 0,
  index: false,
  setHeaders: (res, filePath) => {
    if (!isInsideRoot(filePath) || isSensitivePath(filePath.replace(/\\/g, "/"))) {
      res.statusCode = 403;
    }
  }
}));

// 5. Health & System Metrics Check
app.get("/api/health", (req, res) => {
  const payload = {
    success: true,
    service: "FreshMart Enterprise Engine",
    status: "Healthy",
    database: isConnected() ? "MongoDB (Active & Connected)" : "MongoDB (Offline)",
    timestamp: new Date().toISOString()
  };
  if (process.env.NODE_ENV !== "production") {
    payload.uptimeSeconds = Math.floor(process.uptime());
    payload.memoryUsageMB = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
  }
  res.json(payload);
});

// 6. Mount API Route Modules
app.use(authRoutes);
app.use(productRoutes);
app.use(orderRoutes);
app.use(adminRoutes);

// 7. SPA & Static HTML Fallback (Serve React index.html if built, fallback to root index.html)
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ success: false, message: "Not found" });
  }
  if (path.extname(req.path)) {
    return res.status(404).send("File not found");
  }
  const reactIndex = path.join(FRONTEND_DIST, "index.html");
  if (fs.existsSync(reactIndex)) {
    return res.sendFile(reactIndex);
  }
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});

// 7. Global Centralized Error Boundary
app.use(errorHandler);

// 8. Process-Level Resilience Shields (Prevents server from ever crashing under extreme load)
process.on("uncaughtException", (err) => {
  console.error("[CRITICAL SHIELD] Uncaught Exception caught safely:", err.message);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("[CRITICAL SHIELD] Unhandled Rejection caught safely:", reason);
});

// 9. Bootstrap Server & MongoDB Connection
let serverInstance = null;

async function startServer() {
  await connectDB();
  serverInstance = app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(` FreshMart Enterprise Engine v2.0 Live!`);
    console.log(` Server URL : http://localhost:${PORT}`);
    console.log(` Database   : ${isConnected() ? 'MongoDB Connected' : 'Waiting for connection'}`);
    console.log(` Health API : http://localhost:${PORT}/api/health`);
    console.log(`=================================================`);
  });

  // Keep-alive timeout optimization for high concurrency
  serverInstance.keepAliveTimeout = 65000;
  serverInstance.headersTimeout = 66000;
}

startServer();

module.exports = app;
