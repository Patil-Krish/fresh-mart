require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { connectDB, isConnected } = require("../config/db");
const User = require("../models/User");
const { blindIndex } = require("../middleware/auth");

async function makeAdmin() {
  await connectDB();
  if (!isConnected()) {
    console.error("MongoDB not connected.");
    process.exit(1);
  }

  const targetEmail = process.argv[2];
  if (!targetEmail) {
    console.error("Usage: node backend/scripts/make-admin.js <admin-email>");
    process.exit(1);
  }
  const normalized = targetEmail.trim().toLowerCase();
  const emailHash = blindIndex(normalized);
  console.log(`Setting role 'admin' for user email hash: ${emailHash.slice(0, 12)}...`);

  const updated = await User.findOneAndUpdate(
    { $or: [{ emailHash }, { email: normalized }] },
    { $set: { role: "admin" } },
    { returnDocument: "after" }
  );

  if (!updated) {
    console.log(`User with email "${targetEmail}" not found.`);
  } else {
    console.log(`User ${updated.name} (${updated.email}) is now an ADMIN!`);
  }
  process.exit(0);
}

makeAdmin();
