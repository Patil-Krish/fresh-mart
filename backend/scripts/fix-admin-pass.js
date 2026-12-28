require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const User = require("../models/User");
const { hashPassword } = require("../middleware/auth");

async function resetAdminPassword() {
  const targetEmail = process.env.ADMIN_EMAIL;
  const newPlainPassword = process.env.ADMIN_PASSWORD;

  if (!targetEmail || !newPlainPassword || newPlainPassword.length < 8) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in the environment before running this script.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/freshmart");

  const hashedPassword = hashPassword(newPlainPassword);
  const updated = await User.findOneAndUpdate(
    { email: String(targetEmail).trim().toLowerCase() },
    { $set: { password: hashedPassword, role: "admin" } },
    { returnDocument: "after", upsert: true }
  );

  console.log("Admin account updated for", updated.email);
  process.exit(0);
}

resetAdminPassword().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
