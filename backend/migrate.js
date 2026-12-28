require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const fs = require("fs");
const path = require("path");
const { connectDB, isConnected, USERS_FILE } = require("./db");
const User = require("./models/User");
const crypto = require("crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `pbkdf2$100000$${salt}$${hash}`;
}

async function migrate() {
  await connectDB();
  if (!isConnected()) {
    console.log("MongoDB not connected. Skipping seed.");
    process.exit(0);
  }

  if (!fs.existsSync(USERS_FILE)) {
    console.log("No users.json to migrate.");
    process.exit(0);
  }

  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  console.log(`Found ${users.length} users in users.json. Syncing to MongoDB...`);

  for (const u of users) {
    const email = u.email.trim().toLowerCase();
    const existing = await User.findOne({ email });
    const passwordHash = u.password.startsWith("pbkdf2$") ? u.password : hashPassword(u.password);

    if (!existing) {
      await User.create({
        name: u.name || "Customer",
        email,
        password: passwordHash
      });
      console.log(`+ Migrated user ${email}`);
    } else {
      console.log(`= User ${email} already in MongoDB`);
    }
  }

  console.log("Migration finished successfully!");
  process.exit(0);
}

migrate();
