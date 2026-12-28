require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const fs = require("fs");
const path = require("path");
const { connectDB, isConnected } = require("./db");
const Product = require("./models/Product");

// Additional real-life household essential groceries to add to catalog
const additionalRealProducts = [
  // Vegetables
  {
    name: "Red Onion (Nashik Special)",
    category: "vegetable",
    price: 38,
    oldPrice: 45,
    unit: "/ kg",
    image: "image/onion.png",
    rating: "4.9",
    offer: "LOCAL FAVORITE",
    stock: 120,
    inStock: true,
    description: "Hand-sorted sharp and pungent fresh red onions from Nashik farms.",
    origin: "Nashik, Maharashtra"
  },
  {
    name: "Hydroponic Cherry Tomatoes",
    category: "vegetable",
    price: 65,
    oldPrice: 85,
    unit: "/ 250g",
    image: "image/tomato.png",
    rating: "4.9",
    offer: "HYDROPONIC",
    stock: 45,
    inStock: true,
    description: "Sweet and juicy pesticide-free hydroponic cherry tomatoes.",
    origin: "Greenhouse Farms"
  },
  {
    name: "Fresh Baby Spinach Leaves",
    category: "vegetable",
    price: 35,
    oldPrice: 40,
    unit: "/ 200g box",
    image: "image/spinach.png",
    rating: "4.8",
    offer: "CLEANED & WASHED",
    stock: 60,
    inStock: true,
    description: "Hydro-washed baby spinach tender leaves ready for cooking or salad.",
    origin: "Polyhouse Fresh"
  },
  {
    name: "Tender Green Capsicum",
    category: "vegetable",
    price: 45,
    oldPrice: 55,
    unit: "/ 500g",
    image: "image/YellowBellPepper.png",
    rating: "4.7",
    stock: 80,
    inStock: true,
    description: "Thick walled crisp bell peppers harvested daily.",
    origin: "Local Mandi"
  },

  // Fruits
  {
    name: "Shimla Crisp Red Apples",
    category: "fruit",
    price: 160,
    oldPrice: 190,
    unit: "/ kg (4 pcs)",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUgMy1u5uGZglVmqaRohjw_YQ7UO_NpIlcqWbTDNtHRzip5y5PSQMLt1E&s=10",
    rating: "4.9",
    offer: "FARM FRESH",
    stock: 90,
    inStock: true,
    description: "Sweet, crunchy and aromatic freshly picked Himachal Pradesh apples.",
    origin: "Shimla Orchards"
  },
  {
    name: "Robusta Golden Bananas",
    category: "fruit",
    price: 45,
    oldPrice: 55,
    unit: "/ dozen",
    image: "image/banana.png",
    rating: "4.8",
    offer: "DAILY FRESH",
    stock: 150,
    inStock: true,
    description: "Naturally ripened sweet bananas rich in potassium.",
    origin: "Jalgaon, Maharashtra"
  },
  {
    name: "Fresh Tender Coconut Water",
    category: "fruit",
    price: 55,
    oldPrice: 65,
    unit: "/ pc (350ml)",
    image: "image/Coconut-water.png",
    rating: "4.9",
    offer: "ELECTROLYTE RICH",
    stock: 75,
    inStock: true,
    description: "Cut fresh on demand, naturally chilled sweet coconut water.",
    origin: "Pollachi, Tamil Nadu"
  },
  {
    name: "Nagpur Sweet Santra Oranges",
    category: "fruit",
    price: 90,
    oldPrice: 110,
    unit: "/ kg",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTI-YAvmFSz3SQuppaBqW3eSYGpiNz-HOJRAvh4b3cWVhbdwYKMh2gCIxAS&s=10",
    rating: "4.8",
    offer: "VITAMIN C",
    stock: 65,
    inStock: true,
    description: "Juicy easy-to-peel seasonal table oranges from Nagpur.",
    origin: "Nagpur, Maharashtra"
  },

  // Dairy & Eggs
  {
    name: "A2 Desi Gir Cow Milk",
    category: "dairy",
    price: 75,
    oldPrice: 85,
    unit: "/ 1 Litre bottle",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRea5uZzZujg3ByzZjv5ncP9Q9YQX24rTQHo6YuGcYxjRNEqJuF5nF-D4Tn&s=10",
    rating: "4.9",
    offer: "A2 CERTIFIED",
    stock: 40,
    inStock: true,
    description: "100% pure untreated, hormone-free glass bottle A2 Gir cow whole milk.",
    origin: "Vedic Gaushala"
  },
  {
    name: "Fresh Soft Malai Paneer",
    category: "dairy",
    price: 95,
    oldPrice: 110,
    unit: "/ 200g vacuum pack",
    image: "https://www.between2kitchens.com/wp-content/uploads/2021/09/Paneer-cubes-on-cutting-board-edited-19-of-1-1.jpg",
    rating: "4.9",
    offer: "EXTRA SOFT",
    stock: 70,
    inStock: true,
    description: "Cottage cheese crafted daily with 20g protein per 100g serving.",
    origin: "Artisanal Dairy"
  },
  {
    name: "Free Range Omega-3 Brown Eggs",
    category: "dairy",
    price: 95,
    oldPrice: 115,
    unit: "/ 6 pack",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRU6-tihD4QeikQ7BQhbpOLYJMhU_coIOTvWl18zl_GTw&s=10",
    rating: "4.9",
    offer: "HIGH PROTEIN",
    stock: 110,
    inStock: true,
    description: "Pasture raised free-range brown eggs enriched with Flaxseed Omega 3.",
    origin: "Happy Hen Farms"
  },

  // Drinks
  {
    name: "Cold Pressed Valencia Orange Juice",
    category: "drinks",
    price: 85,
    oldPrice: 100,
    unit: "/ 300ml bottle",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzDkbWO3mXEDWHhMeQYD9wDrFpHhL6Z60w5afWUVoIlQ&s=10",
    rating: "4.9",
    offer: "NO ADDED SUGAR",
    stock: 50,
    inStock: true,
    description: "Raw slow-pressed orange juice without preservatives, water or sugar.",
    origin: "FreshMart Juice Lab"
  },
  {
    name: "Alphonso Mango Real Pulp Juice",
    category: "drinks",
    price: 65,
    oldPrice: 75,
    unit: "/ 500ml",
    image: "image/mazzaa.png",
    rating: "4.8",
    offer: "RATNAGIRI PULP",
    stock: 80,
    inStock: true,
    description: "Thick and luscious mango nectar made with pure Ratnagiri Alphonso mangoes.",
    origin: "Ratnagiri Farms"
  },

  // Snacks & Munchies
  {
    name: "Organic Jumbo Roasted Makhana",
    category: "snack",
    price: 130,
    oldPrice: 155,
    unit: "/ 100g pack",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsBeVE-J4G0AqCUDZojGGTXktGFf1YfsP3Eniw-YvxnsgC7-WmZI1-1-0&s=10",
    rating: "4.8",
    offer: "SUPER GRAIN",
    stock: 65,
    inStock: true,
    description: "Slow roasted in olive oil with Himalayan pink rock salt.",
    origin: "Mithila, Bihar"
  },
  {
    name: "Kerala Tapioca Salted Chips",
    category: "snack",
    price: 50,
    oldPrice: 60,
    unit: "/ 150g pack",
    image: "image/potato-chips.png",
    rating: "4.7",
    offer: "CRISPY FRESH",
    stock: 90,
    inStock: true,
    description: "Authentic thin sliced tapioca crisps fried in cold-pressed coconut oil.",
    origin: "Kochi, Kerala"
  },

  // Desserts
  {
    name: "Kesar Saffron Matka Kulfi",
    category: "dessert",
    price: 60,
    oldPrice: 75,
    unit: "/ earthen pot",
    image: "image/IceCream-Dessert.png",
    rating: "4.9",
    offer: "AUTHENTIC CLAY POT",
    stock: 40,
    inStock: true,
    description: "Slow simmered rabri kulfi infused with Kashmiri saffron strands and pistachios.",
    origin: "Royal Creamery"
  },
  {
    name: "Hot Gulab Jamun in Desi Ghee",
    category: "dessert",
    price: 75,
    oldPrice: 90,
    unit: "/ 4 pcs (200g)",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLABuhWCGpAlL4ueoPaFVdYf8PGMasds2zNlsc7s_Qkw&s=10",
    rating: "4.9",
    offer: "DESI GHEE",
    stock: 55,
    inStock: true,
    description: "Melt-in-the-mouth khoya dumplings soaked in rose and green cardamom syrup.",
    origin: "Heritage Sweet House"
  }
];

// Extract products array from master database or app.js
function extractProductsFromAppJs() {
  const masterDataPath = path.join(__dirname, "..", "js", "products-data.js");
  if (fs.existsSync(masterDataPath)) {
    try {
      const masterCatalog = require(masterDataPath);
      if (Array.isArray(masterCatalog) && masterCatalog.length > 0) {
        return masterCatalog;
      }
    } catch (e) {
      // Fallback to text parsing
    }
  }

  const appJsPath = path.join(__dirname, "..", "js", "app.js");
  const content = fs.readFileSync(appJsPath, "utf8");

  // Handle let/const products
  const regex = /(?:const|let)\s+products\s*=\s*(\[[\s\S]*?\]);/;
  const match = content.match(regex);
  if (match && match[1]) {
    try {
      const fn = new Function(`return ${match[1]};`);
      return fn();
    } catch (err) {
      console.warn("Failed parsing products array literal:", err.message);
    }
  }

  // Handle fallback inside ternary
  const ternaryIndex = content.indexOf(":\s*\[");
  const arrayStart = content.indexOf("[\n  /* ───", ternaryIndex > -1 ? ternaryIndex : 0);
  if (arrayStart !== -1) {
    const arrayEnd = content.indexOf("];", arrayStart);
    if (arrayEnd !== -1) {
      try {
        const arrayCode = content.slice(arrayStart, arrayEnd + 1);
        const fn = new Function(`return ${arrayCode};`);
        return fn();
      } catch (err) {
        console.warn("Failed parsing fallback slice:", err.message);
      }
    }
  }

  return [];
}

async function seedProducts() {
  await connectDB();
  if (!isConnected()) {
    console.error("MongoDB not connected. Cannot seed products.");
    process.exit(1);
  }

  const existingCatalog = extractProductsFromAppJs();
  console.log(`Found ${existingCatalog.length} base items in js/app.js.`);

  const allItems = [...existingCatalog, ...additionalRealProducts];
  console.log(`Combined total to sync: ${allItems.length} products.`);

  let inserted = 0;
  let updated = 0;

  for (const item of allItems) {
    const filter = { name: item.name.trim() };
    const update = {
      name: item.name.trim(),
      category: item.category,
      price: Number(item.price) || 0,
      oldPrice: item.oldPrice ? Number(item.oldPrice) : null,
      unit: item.unit || "/ kg",
      image: item.image,
      rating: String(item.rating || "4.7"),
      offer: item.offer || "",
      stock: item.stock !== undefined ? Number(item.stock) : Math.floor(30 + Math.random() * 70),
      inStock: item.inStock !== undefined ? Boolean(item.inStock) : true,
      description: item.description || `Farm-fresh high quality ${item.name.toLowerCase()} sourced directly from certified organic growers.`,
      origin: item.origin || "Selected Verified Organic Farms"
    };

    const res = await Product.findOneAndUpdate(filter, { $set: update }, { upsert: true, new: true, rawResult: true });
    if (res.lastErrorObject && res.lastErrorObject.updatedExisting) {
      updated++;
    } else {
      inserted++;
    }
  }

  const totalCount = await Product.countDocuments();
  console.log(`\n=================================================`);
  console.log(` Product Seed Completed!`);
  console.log(` - Inserted: ${inserted}`);
  console.log(` - Updated/Refreshed: ${updated}`);
  console.log(` - Total Products in MongoDB: ${totalCount}`);
  console.log(`=================================================\n`);
  process.exit(0);
}

seedProducts();
