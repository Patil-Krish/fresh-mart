require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { connectDB, isConnected } = require("../config/db");
const User = require("../models/User");
const { blindIndex, encryptField, hashPassword } = require("../middleware/auth");

async function migrateUsers() {
  await connectDB();
  if (!isConnected()) {
    console.error("MongoDB not connected.");
    process.exit(1);
  }

  const users = await User.find({});
  let migrated = 0;

  for (const u of users) {
    let changed = false;
    if (u.email && !u.email.startsWith("enc:v1:")) {
      const normalized = u.email.trim().toLowerCase();
      u.emailHash = blindIndex(normalized);
      u.email = encryptField(normalized);
      changed = true;
    }
    if (u.phone && !u.phone.startsWith("enc:v1:")) {
      u.phone = encryptField(u.phone);
      changed = true;
    }
    if (u.address && !u.address.startsWith("enc:v1:")) {
      u.address = encryptField(u.address);
      changed = true;
    }
    if (u.password && !u.password.startsWith("pbkdf2$")) {
      u.password = hashPassword(u.password);
      changed = true;
    }
    if (changed) {
      await u.save();
      migrated++;
    }
  }

  console.log(`Encrypted ${migrated} of ${users.length} user record(s) in MongoDB.`);
  process.exit(0);
}

migrateUsers();
