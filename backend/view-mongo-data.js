require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const { connectDB, isConnected } = require("./db");
const User = require("./models/User");
const Order = require("./models/Order");
const Product = require("./models/Product");

async function viewDatabase() {
  await connectDB();
  console.log("=================================================");
  console.log("   LIVE MONGODB DATABASE INSPECTOR: freshmart    ");
  console.log("=================================================\n");

  const users = await User.find({}, { password: 0 });
  console.log(`[1] MONGODB "users" COLLECTION (${users.length} Users):`);
  console.log("-------------------------------------------------");
  users.forEach((u, i) => {
    console.log(`${i + 1}. [ID: ${u._id}]`);
    console.log(`   Name:  ${u.name}`);
    console.log(`   Email: ${u.email}`);
    console.log(`   Role:  ${u.role}`);
    console.log(`   Since: ${u.createdAt}\n`);
  });

  const orders = await Order.find();
  console.log(`[2] MONGODB "orders" COLLECTION (${orders.length} Orders):`);
  console.log("-------------------------------------------------");
  orders.forEach((o, i) => {
    console.log(`${i + 1}. Order #${o.orderId} (ID: ${o._id})`);
    console.log(`   Customer: ${o.customerName} (${o.userEmail})`);
    console.log(`   Amount:   Rs. ${o.totalAmount} | Status: ${o.status}`);
    console.log(`   Items:    ${o.items.map(item => `${item.name} x${item.quantity}`).join(", ")}`);
    console.log(`   Date:     ${o.createdAt}\n`);
  });

  const products = await Product.find().sort({ createdAt: -1 });
  console.log(`[3] MONGODB "products" COLLECTION (${products.length} Products):`);
  console.log("-------------------------------------------------");
  console.log(`Sample of latest 5 products:`);
  products.slice(0, 5).forEach((p, i) => {
    console.log(`${i + 1}. ${p.name} [Category: ${p.category}]`);
    console.log(`   Price: Rs. ${p.price} ${p.unit} | Stock: ${p.stock} (${p.inStock ? 'In Stock' : 'Out of Stock'})`);
    console.log(`   Origin: ${p.origin} | Offer: ${p.offer || 'None'}\n`);
  });

  console.log("=================================================");
  process.exit(0);
}

viewDatabase();
