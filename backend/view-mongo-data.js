require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const { connectDB, isConnected } = require("./config/db");
const User = require("./models/User");
const Order = require("./models/Order");
const Product = require("./models/Product");

function maskEmail(email) {
  const s = String(email || "");
  const at = s.indexOf("@");
  if (at <= 1) return "***";
  return `${s.slice(0, 2)}***${s.slice(at)}`;
}

async function viewDatabase() {
  await connectDB();
  if (!isConnected()) {
    console.error("MongoDB not connected.");
    process.exit(1);
  }
  console.log("=================================================");
  console.log("   LIVE MONGODB DATABASE INSPECTOR: freshmart    ");
  console.log("=================================================\n");

  const users = await User.find({});
  console.log(`[1] MONGODB "users" COLLECTION (${users.length} Users):`);
  console.log("-------------------------------------------------");
  users.forEach((u, i) => {
    const safe = u.toSafeObject();
    console.log(`${i + 1}. [ID: ${safe._id}] Name: ${safe.name} | Role: ${safe.role} | Email: ${maskEmail(safe.email)}`);
  });

  const orders = await Order.find().sort({ createdAt: -1 }).limit(15);
  console.log(`\n[2] MONGODB "orders" COLLECTION (${await Order.countDocuments()} Total, showing latest ${orders.length}):`);
  console.log("-------------------------------------------------");
  orders.forEach((o, i) => {
    console.log(`${i + 1}. Order #${o.orderId} | Amount: Rs. ${o.totalAmount} | Status: ${o.status} | Items: ${o.items.length}`);
  });

  const productCount = await Product.countDocuments();
  const products = await Product.find().sort({ createdAt: -1 }).limit(5);
  console.log(`\n[3] MONGODB "products" COLLECTION (${productCount} Total, sample 5):`);
  console.log("-------------------------------------------------");
  products.forEach((p, i) => {
    console.log(`${i + 1}. ${p.name} [${p.category}] Rs. ${p.price} ${p.unit} (Stock: ${p.stock})`);
  });

  console.log("\n=================================================");
  process.exit(0);
}

viewDatabase();
