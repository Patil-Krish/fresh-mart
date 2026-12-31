const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { isConnected } = require("../config/db");
const { verifyAuthToken } = require("../middleware/auth");
const { computeOrderTotals } = require("../config/coupons");

// In-memory SSE subscriber registry: orderId -> Set<ServerResponse>
const orderSubscribers = new Map();

function broadcastOrderUpdate(orderId, payload) {
  const subs = orderSubscribers.get(orderId);
  if (!subs || subs.size === 0) return;
  const frame = `event: location\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const clientRes of subs) {
    try {
      clientRes.write(frame);
      if (typeof clientRes.flush === "function") clientRes.flush();
    } catch {
      subs.delete(clientRes);
    }
  }
}

function maskPhone(phone) {
  const digits = String(phone || "").replace(/\s+/g, "");
  if (!digits) return "";
  if (digits.length <= 4) return "****";
  return `${digits.slice(0, 3)} ******${digits.slice(-4)}`;
}

function sanitizeOrderForClient(order, fullAccess) {
  const isOutForDelivery = order.status === "Out for Delivery";
  const base = {
    orderId: order.orderId,
    status: order.status,
    statusTimestamps: order.statusTimestamps || { confirmedAt: order.createdAt },
    estimatedDeliveryMinutes: order.estimatedDeliveryMinutes,
    deliveryCoordinates: order.deliveryCoordinates,
    riderCoordinates: isOutForDelivery ? order.riderCoordinates : null,
    riderTelemetry: isOutForDelivery ? order.riderTelemetry : null,
    riderName: order.riderName,
    riderPhone: maskPhone(order.riderPhone),
    items: Array.isArray(order.items)
      ? order.items.map((item) => ({ name: item.name, quantity: item.quantity, unit: item.unit }))
      : [],
    createdAt: order.createdAt,
    updatedAt: order.updatedAt
  };
  if (!fullAccess) return base;
  return {
    ...order,
    customerPhone: maskPhone(order.customerPhone),
    riderPhone: maskPhone(order.riderPhone),
    riderCoordinates: isOutForDelivery ? order.riderCoordinates : null,
    riderTelemetry: isOutForDelivery ? order.riderTelemetry : null
  };
}

const DELIVERY_HUB = {
  lat: 19.1290,
  lng: 72.8940,
  maxRadiusKm: 15,
  name: "Powai Dark Hub #4, Mumbai"
};

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isValidCoord(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function safeCoordinates(raw, fallback) {
  const lat = Number(raw && raw.lat);
  const lng = Number(raw && raw.lng);
  if (!isValidCoord(lat, lng)) {
    return fallback;
  }
  return { lat, lng };
}

function canViewFullOrder(req, order) {
  if (!req.user) return false;
  if (req.user.role === "admin") return true;
  return req.user.id === order.userId || (req.user.email && req.user.email === order.userEmail);
}

async function createOrder(req, res, next) {
  try {
    let { items, customerName, customerPhone, deliveryAddress, paymentMethod = "COD", customer } = req.body;

    if (customer) {
      if (!customerName) customerName = customer.name;
      if (!customerPhone) customerPhone = customer.phone;
      if (!deliveryAddress) deliveryAddress = customer.address;
    }

    let pm = String(paymentMethod).toUpperCase();
    if (pm.includes("CASH") || pm.includes("COD") || pm.includes("DELIVERY")) pm = "COD";
    else if (pm.includes("UPI")) pm = "UPI";
    else if (pm.includes("CARD")) pm = "CARD";
    else if (pm.includes("NET")) pm = "NETBANKING";
    else pm = "COD";
    paymentMethod = pm;

    if (!items || !Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ success: false, message: "Order must contain 1 to 50 items" });
    }

    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const userId = req.user ? req.user.id : "guest";
    const userEmail = req.user ? req.user.email : "guest@freshmart.com";
    const rawKey = req.headers["idempotency-key"] || req.body.clientOrderKey || "";
    const clientOrderKey = String(rawKey).trim().slice(0, 80);

    if (clientOrderKey) {
      const existingOrder = await Order.findOne({ userId, clientOrderKey }).lean();
      if (existingOrder) {
        return res.json({
          success: true,
          deduplicated: true,
          message: "Order already confirmed!",
          order: existingOrder
        });
      }
    }

    const rawDestLat = req.body.dest_lat !== undefined ? Number(req.body.dest_lat) : Number(req.body.deliveryCoordinates?.lat);
    const rawDestLng = req.body.dest_lng !== undefined ? Number(req.body.dest_lng) : Number(req.body.deliveryCoordinates?.lng);
    const hasExplicitDest = req.body.dest_lat !== undefined || req.body.deliveryCoordinates !== undefined;

    if (hasExplicitDest && !isValidCoord(rawDestLat, rawDestLng)) {
      return res.status(400).json({ success: false, message: "Invalid delivery coordinates" });
    }

    const destCoords = hasExplicitDest
      ? { lat: rawDestLat, lng: rawDestLng }
      : { lat: 19.1176, lng: 72.9060 };

    const distanceFromHubKm = haversineKm(DELIVERY_HUB.lat, DELIVERY_HUB.lng, destCoords.lat, destCoords.lng);
    if (distanceFromHubKm > DELIVERY_HUB.maxRadiusKm) {
      return res.status(400).json({
        success: false,
        message: `Delivery address is ${distanceFromHubKm.toFixed(1)} km away, outside our ${DELIVERY_HUB.maxRadiusKm} km delivery area.`
      });
    }

    const aggregated = new Map();
    for (const item of items) {
      const qty = Math.min(20, Math.max(1, Math.floor(Number(item.quantity) || 1)));
      let product = null;
      if (item.productId && mongoose.isValidObjectId(item.productId)) {
        product = await Product.findById(item.productId).lean();
      }
      if (!product && item.name) {
        const cleanName = String(item.name).trim().slice(0, 100);
        const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        product = await Product.findOne({
          name: { $regex: new RegExp("^" + escapeRegex(cleanName) + "$", "i") }
        }).lean();

        if (!product) {
          const baseName = cleanName
            .replace(/\s*\((?:Select|Saver Pack|Hydro|Organic)\)\s*$/i, "")
            .replace(/\s*#\d+\s*$/i, "")
            .trim();
          if (baseName && baseName !== cleanName) {
            product = await Product.findOne({
              name: { $regex: new RegExp("^" + escapeRegex(baseName) + "$", "i") }
            }).lean();
          }
        }
      }

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Item not in catalog: ${item.name || item.productId || "Unknown item"}`
        });
      }

      const key = product._id.toString();
      const prev = aggregated.get(key);
      if (prev) prev.qty += qty;
      else aggregated.set(key, { product, qty });
    }

    const sanitizedItems = [];
    let computedTotal = 0;
    for (const { product, qty } of aggregated.values()) {
      if (!product.inStock || product.stock < qty) {
        const available = Math.max(0, Number(product.stock || 0));
        return res.status(409).json({
          success: false,
          message: available === 0 ? `${product.name} is currently out of stock.` : `Only ${available} left in stock for ${product.name}.`
        });
      }
      computedTotal += product.price * qty;
      sanitizedItems.push({
        name: product.name,
        price: product.price,
        quantity: qty,
        unit: product.unit || "",
        image: product.image || ""
      });
    }

    const totals = computeOrderTotals(computedTotal, req.body.couponCode);
    if (req.body.couponCode && !totals.valid) {
      return res.status(400).json({ success: false, message: totals.message });
    }

    const decremented = [];
    try {
      for (const { product, qty } of aggregated.values()) {
        const updated = await Product.findOneAndUpdate(
          { _id: product._id, inStock: true, stock: { $gte: qty } },
          { $inc: { stock: -qty } },
          { returnDocument: "after" }
        );
        if (!updated) {
          throw Object.assign(new Error(`${product.name} just ran out of stock.`), { statusCode: 409 });
        }
        decremented.push({ id: product._id, qty });
        if (updated.stock <= 0) {
          await Product.updateOne({ _id: updated._id }, { $set: { inStock: false, stock: 0 } });
        }
      }
    } catch (stockErr) {
      for (const d of decremented) {
        await Product.updateOne({ _id: d.id }, { $inc: { stock: d.qty }, $set: { inStock: true } });
      }
      return res.status(stockErr.statusCode || 409).json({ success: false, message: stockErr.message });
    }

    const orderId = "FM-" + crypto.randomBytes(8).toString("hex");
    const orderData = {
      orderId,
      userId,
      userEmail,
      customerName: String(customerName || (req.user ? req.user.name : "Valued Customer")).slice(0, 80),
      customerPhone: String(customerPhone || "").slice(0, 20),
      deliveryAddress: String(deliveryAddress || "").slice(0, 300),
      paymentMethod,
      items: sanitizedItems,
      totalAmount: totals.totalAmount,
      status: "Confirmed",
      statusTimestamps: { confirmedAt: new Date() },
      estimatedDeliveryMinutes: Math.max(10, Math.round(distanceFromHubKm * 4 + 8)),
      deliveryCoordinates: destCoords,
      dest_lat: destCoords.lat,
      dest_lng: destCoords.lng,
      riderCoordinates: { lat: DELIVERY_HUB.lat, lng: DELIVERY_HUB.lng },
      riderName: "Rahul Verma",
      riderPhone: "+91 98251 44320",
      ...(clientOrderKey ? { clientOrderKey } : {})
    };

    let newOrder;
    try {
      newOrder = await Order.create(orderData);
    } catch (createErr) {
      for (const d of decremented) {
        await Product.updateOne({ _id: d.id }, { $inc: { stock: d.qty }, $set: { inStock: true } });
      }
      if (clientOrderKey && createErr?.code === 11000) {
        const existingOrder = await Order.findOne({ userId, clientOrderKey }).lean();
        if (existingOrder) {
          return res.json({ success: true, deduplicated: true, message: "Order already confirmed!", order: existingOrder });
        }
      }
      throw createErr;
    }

    const { recordActivity } = require("./activityController");
    await recordActivity(req, "ORDER_PLACED", {
      orderId: newOrder.orderId,
      totalAmount: newOrder.totalAmount,
      itemCount: sanitizedItems.length
    });

    return res.status(201).json({
      success: true,
      message: "Order placed and saved to MongoDB successfully!",
      pricing: totals,
      order: newOrder
    });
  } catch (err) {
    next(err);
  }
}

async function getUserOrders(req, res, next) {
  try {
    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const orders = await Order.find({
      $or: [{ userId: req.user.id }, { userEmail: req.user.email }]
    }).sort({ createdAt: -1 }).limit(30).lean();

    return res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (err) {
    next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const { orderId } = req.params;

    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const order = await Order.findOne({ orderId }).lean();
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const fullAccess = canViewFullOrder(req, order);
    if (!fullAccess) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only view your own order"
      });
    }
    return res.json({
      success: true,
      order: sanitizeOrderForClient(order, true)
    });
  } catch (err) {
    next(err);
  }
}

async function geocodeAddress(req, res) {
  const q = String(req.query.q || "").trim().slice(0, 200);
  if (!q) {
    return res.status(400).json({ success: false, message: "Address query is required" });
  }
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(q)}`;
    const response = await fetch(url, {
      headers: { "User-Agent": "FreshMart-Delivery/1.0" }
    });
    if (!response.ok) {
      return res.status(502).json({ success: false, message: "Geocoding service unavailable" });
    }
    const results = await response.json();
    if (!Array.isArray(results) || results.length === 0) {
      return res.status(404).json({ success: false, message: "Could not find that address. Try adding city or PIN code." });
    }
    const lat = Number(results[0].lat);
    const lng = Number(results[0].lon);
    const distanceKm = haversineKm(DELIVERY_HUB.lat, DELIVERY_HUB.lng, lat, lng);
    return res.json({
      success: true,
      lat,
      lng,
      displayName: results[0].display_name,
      distanceKm: Number(distanceKm.toFixed(2)),
      inDeliveryArea: distanceKm <= DELIVERY_HUB.maxRadiusKm,
      maxRadiusKm: DELIVERY_HUB.maxRadiusKm
    });
  } catch (err) {
    return res.status(502).json({ success: false, message: "Failed to geocode address" });
  }
}

async function updateRiderLocation(req, res, next) {
  try {
    const { orderId } = req.params;
    const lat = Number(req.body.lat);
    const lng = Number(req.body.lng);
    const speed = Number.isFinite(Number(req.body.speed)) ? Math.max(0, Number(req.body.speed)) : 0;
    const heading = Number.isFinite(Number(req.body.heading)) ? Number(req.body.heading) : 0;
    const accuracy = Number.isFinite(Number(req.body.accuracy)) ? Number(req.body.accuracy) : 0;

    if (!isValidCoord(lat, lng)) {
      return res.status(400).json({ success: false, message: "Invalid GPS coordinates" });
    }
    if (accuracy > 100) {
      return res.status(400).json({ success: false, message: "GPS accuracy > 100m ignored" });
    }
    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Verify rider assignment (admin or assigned rider)
    const isAdmin = req.user?.role === "admin";
    const isAssignedRider =
      (order.riderId && order.riderId === req.user?.id) ||
      (order.riderEmail && req.user?.email && order.riderEmail === req.user.email) ||
      (!order.riderId && req.user?.role === "rider");

    if (!isAdmin && !isAssignedRider) {
      return res.status(403).json({ success: false, message: "Forbidden: Rider is not assigned to this order" });
    }

    if (order.status === "Delivered" || order.status === "Cancelled") {
      return res.status(400).json({ success: false, message: "Order is already closed" });
    }

    // Reject physically impossible jumps (> 120 km/h over > 200m)
    const now = new Date();
    if (order.riderTelemetry?.timestamp && isValidCoord(order.riderTelemetry.lat, order.riderTelemetry.lng)) {
      const jumpKm = haversineKm(order.riderTelemetry.lat, order.riderTelemetry.lng, lat, lng);
      const elapsedHours = Math.max(1 / 3600, (now.getTime() - new Date(order.riderTelemetry.timestamp).getTime()) / 3600000);
      const impliedSpeedKmh = jumpKm / elapsedHours;
      if (jumpKm > 0.2 && impliedSpeedKmh > 120) {
        return res.status(422).json({
          success: false,
          message: `Impossible GPS jump rejected (${jumpKm.toFixed(2)} km at ${Math.round(impliedSpeedKmh)} km/h)`
        });
      }
    }

    const telemetry = { lat, lng, speed, heading, accuracy, timestamp: now };
    order.riderCoordinates = { lat, lng };
    order.riderTelemetry = telemetry;

    // Auto-transition to Arrived when within 50m (0.05 km) of destination
    if (isValidCoord(order.dest_lat, order.dest_lng)) {
      const distKm = haversineKm(lat, lng, order.dest_lat, order.dest_lng);
      if (distKm <= 0.05 && order.status === "Out for Delivery") {
        order.status = "Arrived";
        order.statusTimestamps = order.statusTimestamps || {};
        order.statusTimestamps.arrivedAt = now;
      }
    }
    await order.save();

    const isOut = order.status === "Out for Delivery";
    broadcastOrderUpdate(orderId, {
      orderId,
      status: order.status,
      statusTimestamps: order.statusTimestamps,
      riderCoordinates: isOut ? order.riderCoordinates : null,
      riderTelemetry: isOut ? order.riderTelemetry : null
    });

    return res.json({ success: true, riderTelemetry: telemetry });
  } catch (err) {
    next(err);
  }
}

async function streamOrderTracking(req, res, next) {
  try {
    const { orderId } = req.params;
    const headerToken = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
    const queryToken = String(req.query.token || "").trim();
    const user = verifyAuthToken(headerToken || queryToken);

    if (!user) {
      return res.status(401).json({ success: false, message: "Authentication required to subscribe to order updates" });
    }
    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const order = await Order.findOne({ orderId }).lean();
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const isOwner = user.role === "admin" || user.id === order.userId || (user.email && user.email === order.userEmail);
    if (!isOwner) {
      return res.status(403).json({ success: false, message: "Forbidden: You can only subscribe to your own order" });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    if (typeof res.flushHeaders === "function") res.flushHeaders();

    if (!orderSubscribers.has(orderId)) {
      orderSubscribers.set(orderId, new Set());
    }
    orderSubscribers.get(orderId).add(res);

    const initialPayload = {
      orderId: order.orderId,
      status: order.status,
      statusTimestamps: order.statusTimestamps || { confirmedAt: order.createdAt },
      riderCoordinates: order.status === "Out for Delivery" ? order.riderCoordinates : null,
      riderTelemetry: order.status === "Out for Delivery" ? order.riderTelemetry : null,
      deliveryCoordinates: order.deliveryCoordinates,
      updatedAt: order.updatedAt
    };
    res.write(`event: location\ndata: ${JSON.stringify(initialPayload)}\n\n`);
    if (typeof res.flush === "function") res.flush();

    const heartbeat = setInterval(() => {
      try {
        res.write(": ping\n\n");
        if (typeof res.flush === "function") res.flush();
      } catch {
        clearInterval(heartbeat);
      }
    }, 25000);

    req.on("close", () => {
      clearInterval(heartbeat);
      const set = orderSubscribers.get(orderId);
      if (set) {
        set.delete(res);
        if (set.size === 0) orderSubscribers.delete(orderId);
      }
    });
  } catch (err) {
    next(err);
  }
}

async function getRoutePath(req, res) {
  const fromLat = Number(req.query.fromLat);
  const fromLng = Number(req.query.fromLng);
  const toLat = Number(req.query.toLat);
  const toLng = Number(req.query.toLng);

  if (!isValidCoord(fromLat, fromLng) || !isValidCoord(toLat, toLng)) {
    return res.status(400).json({ success: false, message: "Invalid route coordinates" });
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("OSRM unavailable");
    const data = await response.json();
    const route = data?.routes?.[0];
    if (!route) throw new Error("No route found");

    const coordinates = Array.isArray(route.geometry?.coordinates)
      ? route.geometry.coordinates.map(([lng, lat]) => [lat, lng])
      : [[fromLat, fromLng], [toLat, toLng]];

    return res.json({
      success: true,
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      durationMinutes: Math.max(1, Math.ceil(route.duration / 60)),
      coordinates
    });
  } catch {
    // Straight-line Haversine fallback if routing API is unreachable
    const distanceKm = Number(haversineKm(fromLat, fromLng, toLat, toLng).toFixed(2));
    return res.json({
      success: true,
      fallback: true,
      distanceKm,
      durationMinutes: Math.max(1, Math.ceil((distanceKm / 22) * 60)),
      coordinates: [[fromLat, fromLng], [toLat, toLng]]
    });
  }
}

async function validateCoupon(req, res) {
  const { code, subtotal } = req.body || {};
  const result = computeOrderTotals(Number(subtotal) || 0, code);
  return res.status(result.valid ? 200 : 400).json({
    success: result.valid,
    ...result
  });
}

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  geocodeAddress,
  updateRiderLocation,
  streamOrderTracking,
  broadcastOrderUpdate,
  getRoutePath,
  validateCoupon
};
