const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const { isConnected } = require("../config/db");
const { decryptField } = require("../middleware/auth");

// 1. Admin Dashboard Analytics & Metrics
async function getDashboardStats(req, res, next) {
  try {
    if (!isConnected()) {
      return res.status(503).json({ success: false, message: "Database temporarily unavailable" });
    }

    const [totalOrders, totalUsers, totalProducts, recentOrders, rawUsers, revenueData] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments(),
      Product.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(15).lean(),
      User.find().select("-password -emailHash").sort({ createdAt: -1 }).limit(15).lean(),
      Order.aggregate([
        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
      ])
    ]);

    const allUsers = rawUsers.map((u) => ({
      ...u,
      email: u.email && u.email.startsWith("enc:v1:") ? decryptField(u.email) : u.email,
      phone: u.phone && u.phone.startsWith("enc:v1:") ? decryptField(u.phone) : u.phone,
      address: u.address && u.address.startsWith("enc:v1:") ? decryptField(u.address) : u.address
    }));

    const totalRevenue = revenueData[0] ? revenueData[0].total : 0;

    return res.json({
      success: true,
      stats: {
        totalOrders,
        totalUsers,
        totalProducts,
        totalRevenue
      },
      recentOrders,
      users: allUsers,
      db: "mongodb"
    });
  } catch (err) {
    next(err);
  }
}

// 2. Update Order Status
async function updateOrderStatus(req, res, next) {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ["Confirmed", "Packing", "Out for Delivery", "Arrived", "Delivered", "Cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const now = new Date();
    const tsFieldMap = {
      Confirmed: "statusTimestamps.confirmedAt",
      Packing: "statusTimestamps.packedAt",
      "Out for Delivery": "statusTimestamps.outForDeliveryAt",
      Arrived: "statusTimestamps.arrivedAt",
      Delivered: "statusTimestamps.deliveredAt",
      Cancelled: "statusTimestamps.cancelledAt"
    };

    const updateDoc = {
      $set: {
        status,
        [tsFieldMap[status]]: now
      }
    };

    // Privacy: stop retaining precise rider telemetry once Delivered or Cancelled
    if (status === "Delivered" || status === "Cancelled") {
      updateDoc.$unset = { riderTelemetry: 1 };
    }

    const order = await Order.findOneAndUpdate(
      { orderId },
      updateDoc,
      { returnDocument: "after" }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const { broadcastOrderUpdate } = require("./orderController");
    broadcastOrderUpdate(orderId, {
      orderId: order.orderId,
      status: order.status,
      statusTimestamps: order.statusTimestamps,
      riderCoordinates: order.status === "Out for Delivery" ? order.riderCoordinates : null,
      riderTelemetry: order.status === "Out for Delivery" ? order.riderTelemetry : null
    });

    return res.json({
      success: true,
      message: `Order #${orderId} status updated to ${status}`,
      order
    });
  } catch (err) {
    next(err);
  }
}

// 3. Delete Order from MongoDB
async function deleteOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    const deleted = await Order.findOneAndDelete({ orderId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    return res.json({
      success: true,
      message: `Order #${orderId} permanently deleted from MongoDB`
    });
  } catch (err) {
    next(err);
  }
}

// 4. Detailed Database Inspection: Tells the user exactly where data is stored & statistics
async function getDatabaseInspection(req, res, next) {
  try {
    const ActivityLog = require("../models/ActivityLog");
    const mongoose = require("mongoose");
    const connection = mongoose.connection;

    const [userCount, orderCount, productCount, activityCount] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Product.countDocuments(),
      ActivityLog.countDocuments()
    ]);

    const recentActivities = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.json({
      success: true,
      databaseInfo: {
        engine: "MongoDB",
        databaseName: connection.name || "freshmart",
        connectionState: connection.readyState === 1 ? "Connected & Active" : "Disconnected",
        collections: [
          { name: "users", description: "Stores registered customer profiles, credentials (PBKDF2 salted hashes), roles & addresses", count: userCount },
          { name: "orders", description: "Stores placed grocery orders, line items, GPS coordinates, tracking status & delivery rider assignments", count: orderCount },
          { name: "products", description: "Stores catalog products, live stock inventory, prices, categories & farm origins", count: productCount },
          { name: "activitylogs", description: "Stores user behavior audit trail: logins, signups, cart events, GPS queries, order actions", count: activityCount }
        ]
      },
      recentActivities
    });
  } catch (err) {
    next(err);
  }
}

async function getAllOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  getDatabaseInspection
};
