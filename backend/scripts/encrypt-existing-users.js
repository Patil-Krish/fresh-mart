require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { connectDB, isConnected } = require("../config/db");
const User = require("../models/User");
const Order = require("../models/Order");
const Product = require("../models/Product");
const ActivityLog = require("../models/ActivityLog");
const LoginAttempt = require("../models/LoginAttempt");
const { blindIndex, decryptField, encryptField, encryptPasswordHash } = require("../middleware/auth");

async function migrateUsers() {
  await connectDB();
  if (!isConnected()) {
    console.error("MongoDB not connected.");
    process.exit(1);
  }

  // Ensure all MongoDB collection indexes (including partial unique idempotency & TTL lockout indexes) are synced
  await Promise.all([
    User.syncIndexes(),
    Order.syncIndexes(),
    Product.syncIndexes(),
    ActivityLog.syncIndexes(),
    LoginAttempt.syncIndexes(),
  ]);

  const users = await User.find({});
  let migrated = 0;

  for (const u of users) {
    let changed = false;
    const plainEmail = u.email && u.email.startsWith("enc:v1:") ? decryptField(u.email) : u.email;
    if (plainEmail) {
      const normalized = plainEmail.trim().toLowerCase();
      const expectedHash = blindIndex(normalized);
      if (u.emailHash !== expectedHash) {
        u.emailHash = expectedHash;
        changed = true;
      }
      if (!u.email.startsWith("enc:v1:")) {
        u.email = encryptField(normalized);
        changed = true;
      }
    }
    if (u.phone && !u.phone.startsWith("enc:v1:")) {
      u.phone = encryptField(u.phone);
      changed = true;
    }
    if (u.address && !u.address.startsWith("enc:v1:")) {
      u.address = encryptField(u.address);
      changed = true;
    }
    if (u.password) {
      if (u.password.startsWith("pbkdf2$")) {
        u.password = encryptField(u.password);
        changed = true;
      } else if (!u.password.startsWith("enc:v1:")) {
        u.password = encryptPasswordHash(u.password);
        changed = true;
      }
    }
    if (changed) {
      await u.save();
      migrated++;
    }
  }

  console.log(`Encrypted ${migrated} of ${users.length} user record(s) and synced all indexes in MongoDB.`);
  process.exit(0);
}

migrateUsers();
