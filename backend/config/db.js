const mongoose = require("mongoose");

let isMongoConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/freshmart";

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
      maxPoolSize: 50,          // High-throughput connection pool for handling heavy parallel shopper traffic
      minPoolSize: 10,          // Maintain ready warm connections
      socketTimeoutMS: 45000,   // Prevent hanging requests
      connectTimeoutMS: 10000,
      family: 4,                // Prefer IPv4
      retryWrites: true,
      w: "majority"
    });
    isMongoConnected = true;
    console.log(`[FreshMart DB] Connected to MongoDB at: ${uri.split("@").pop()}`);
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[FreshMart DB] MongoDB connection error (${err.message}). Seamlessly running in fallback mode.`);
  }

  mongoose.connection.on("disconnected", () => {
    isMongoConnected = false;
    console.warn("[FreshMart DB] MongoDB disconnected. Standing by for reconnect...");
  });

  mongoose.connection.on("reconnected", () => {
    isMongoConnected = true;
    console.log("[FreshMart DB] MongoDB reconnected successfully!");
  });
}

function isConnected() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDB,
  isConnected
};
