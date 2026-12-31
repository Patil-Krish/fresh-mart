require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const fs = require("fs");
const path = require("path");
const { connectDB, isConnected, USERS_FILE } = require("./db");
const User = require("./models/User");
const { blindIndex, encryptField, encryptPasswordHash } = require("./middleware/auth");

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
    const emailHash = blindIndex(email);
    const existing = await User.findOne({ $or: [{ emailHash }, { email }] });
    const encryptedPass = u.password.startsWith("enc:v1:")
      ? u.password
      : u.password.startsWith("pbkdf2$")
      ? encryptField(u.password)
      : encryptPasswordHash(u.password);

    if (!existing) {
      await User.create({
        name: u.name || "Customer",
        email: encryptField(email),
        emailHash,
        password: encryptedPass
      });
      console.log(`+ Migrated encrypted user ${u.name || "Customer"}`);
    } else {
      console.log(`= User ${u.name || "Customer"} already in MongoDB`);
    }
  }

  console.log("Migration finished successfully!");
  process.exit(0);
}

migrate();
