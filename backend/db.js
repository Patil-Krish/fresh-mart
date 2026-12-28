const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

let isMongoConnected = false;

const USERS_FILE = path.join(__dirname, "users.json");
const ORDERS_FILE = path.join(__dirname, "orders.json");

// Ensure local json files exist for fallback safety
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
}

async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/freshmart";

  try {
    // Attempt Mongoose connection with a quick 3-second timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    isMongoConnected = true;
    console.log(`[FreshMart DB] Connected to MongoDB at: ${uri.split("@").pop()}`);
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[FreshMart DB] MongoDB unavailable (${err.message}). Seamlessly operating in Local JSON Fallback Mode.`);
  }

  mongoose.connection.on("disconnected", () => {
    isMongoConnected = false;
    console.warn("[FreshMart DB] MongoDB disconnected. Switched to Local Fallback Mode.");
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
  isConnected,
  USERS_FILE,
  ORDERS_FILE
};
