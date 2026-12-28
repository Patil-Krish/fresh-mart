require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { connectDB } = require("../config/db");
const Product = require("../models/Product");

// Map keywords to verified high-res local image files
const KEYWORD_MAP = [
  // Vegetables
  { keywords: ["spinach", "palak", "green leaf"], image: "image/spinach.png" },
  { keywords: ["tomato", "tamatar"], image: "image/tomato.png" },
  { keywords: ["potato", "aloo"], image: "image/potato.png" },
  { keywords: ["onion", "pyaz"], image: "image/onion.png" },
  { keywords: ["garlic", "lahsun"], image: "image/garlic.png" },
  { keywords: ["ginger", "adrak"], image: "image/ginger.png" },
  { keywords: ["carrot", "gajar"], image: "image/Carrot.png" },
  { keywords: ["broccoli"], image: "image/Broccoli.png" },
  { keywords: ["cauliflower", "gobi"], image: "image/Cauliflower.png" },
  { keywords: ["cabbage", "patta gobhi"], image: "image/cabbage.png" },
  { keywords: ["cucumber", "kheera"], image: "image/cucumber.png" },
  { keywords: ["capsicum", "bell pepper", "shimla"], image: "image/Green Bell Pepper.png" },
  { keywords: ["green chilli", "mirchi", "chilli"], image: "image/green-chillies.png" },
  { keywords: ["coriander", "dhaniya"], image: "image/coriander-leaves.png" },
  { keywords: ["mint", "pudina"], image: "image/mint-leaves.png" },
  { keywords: ["curry leaf", "kadi patta"], image: "image/curry-leaves.png" },
  { keywords: ["peas", "matar"], image: "image/Green Peas.png" },
  { keywords: ["corn", "bhutta"], image: "image/Sweet Corn.png" },
  { keywords: ["eggplant", "brinjal", "baingan"], image: "image/eggplant.png" },
  { keywords: ["lady finger", "okra", "bhindi"], image: "image/lady-finger.png" },
  { keywords: ["mushroom"], image: "image/mushroom.png" },
  { keywords: ["pumpkin", "kaddu"], image: "image/pumpkin.png" },
  { keywords: ["radish", "mooli"], image: "image/radish.png" },
  { keywords: ["sweet potato", "shakarkand"], image: "image/sweet-potato.png" },
  { keywords: ["zucchini"], image: "image/zucchini.png" },
  { keywords: ["beetroot", "chukandar"], image: "image/beetroot.png" },
  { keywords: ["asparagus"], image: "image/asparagus.png" },
  { keywords: ["bok choy"], image: "image/bok-choy.png" },
  { keywords: ["celery"], image: "image/celery.png" },

  // Fruits
  { keywords: ["mango", "aam", "alphonso"], image: "image/mango.png" },
  { keywords: ["apple", "seb"], image: "image/Green_Apple.png" },
  { keywords: ["banana", "kela"], image: "image/banana.png" },
  { keywords: ["orange", "santra"], image: "image/Orange.png" },
  { keywords: ["pomegranate", "anar"], image: "image/Pomegranate.png" },
  { keywords: ["watermelon", "tarbooz"], image: "image/watermelon.png" },
  { keywords: ["muskmelon", "kharbooja"], image: "image/Muskmelon.png" },
  { keywords: ["strawberry"], image: "image/Strawberry.png" },
  { keywords: ["blueberry"], image: "image/Blueberries.png" },
  { keywords: ["blackberry"], image: "image/Blackberries.png" },
  { keywords: ["kiwi"], image: "image/Fresh Kiwi.png" },
  { keywords: ["pineapple", "ananas"], image: "image/Pineapple.png" },
  { keywords: ["grape", "angoor"], image: "image/grapes.png" },
  { keywords: ["guava", "amrood"], image: "image/Guava.png" },
  { keywords: ["papaya", "papita"], image: "image/papaya.png" },
  { keywords: ["avocado"], image: "image/Avocado.png" },
  { keywords: ["cherry", "cherries"], image: "image/Cherries.png" },
  { keywords: ["dragon"], image: "image/dragon.png" },
  { keywords: ["fig", "anjeer"], image: "image/Fresh Fig Anjeer.png" },
  { keywords: ["coconut", "nariyal"], image: "image/Fresh Whole Coconut.png" },
  { keywords: ["lemon", "nimbu"], image: "image/Lemon.png" },
  { keywords: ["lime", "mosambi"], image: "image/Mosambi Sweet Lime.png" },

  // Dairy
  { keywords: ["paneer", "cottage cheese"], image: "image/paneer.png" },
  { keywords: ["milk", "doodh"], image: "image/freshmart-logo.svg" },
  { keywords: ["butter", "makhan"], image: "image/butter.png" },
  { keywords: ["cheese"], image: "image/cheese.png" },
  { keywords: ["curd", "dahi", "yogurt"], image: "image/yogurt.png" },

  // Drinks & Beverages
  { keywords: ["lassi"], image: "image/lassi.png" },
  { keywords: ["chaas", "buttermilk"], image: "image/masala-chaas.png" },
  { keywords: ["coconut water"], image: "image/Coconut-water.png" },
  { keywords: ["cola", "pepsi"], image: "image/pespsi.png" },
  { keywords: ["coca-cola", "coke"], image: "image/Coca-Cola.png" },
  { keywords: ["sprite", "limca", "dew"], image: "image/Sprite.png" },
  { keywords: ["fanta", "mirinda"], image: "image/fanta.png" },
  { keywords: ["maaza", "frooti", "mango drink"], image: "image/mazzaa.png" },

  // Snacks & Bakery
  { keywords: ["chip", "crisp", "wafer"], image: "image/potato-chips.png" },
  { keywords: ["almond", "badam"], image: "image/badam-milk.png" },
  { keywords: ["toast", "bread"], image: "image/corn-cheese-toast.png" },

  // Desserts & Sweets
  { keywords: ["ice cream", "icecream"], image: "image/IceCream-Dessert.png" },
  { keywords: ["chocolate", "choco"], image: "image/Chocolate-Soft.png" },
  { keywords: ["brownie", "cake"], image: "image/brownie-sundae.png" },
  { keywords: ["gulab jamun"], image: "image/Gulab-Jamun.png" },
  { keywords: ["rasgulla"], image: "image/rasgulla-delight.png" },
  { keywords: ["rasmalai"], image: "image/rasmalai-cream.png" },
  { keywords: ["halwa"], image: "image/gajar-halwa.png" },
  { keywords: ["kheer"], image: "image/rice-kheer.png" },
  { keywords: ["falooda"], image: "image/rose-falooda.png" },
  { keywords: ["barfi"], image: "image/coconut-barfi.png" }
];

const CATEGORY_DEFAULT_IMAGE = {
  vegetable: "image/spinach.png",
  fruit: "image/mango.png",
  dairy: "image/paneer.png",
  drinks: "image/lassi.png",
  snack: "image/potato-chips.png",
  dessert: "image/IceCream-Dessert.png"
};

async function fixAllProductImages() {
  await connectDB();
  console.log("Connected to MongoDB for Product Image enrichment...");

  const products = await Product.find({});
  console.log(`Found ${products.length} products to check...`);

  let updatedCount = 0;

  for (const p of products) {
    const isSvgOrGeneric = !p.image || p.image.includes("freshmart-logo.svg") || p.image.includes("placeholder");
    
    // Find best matching specific food image based on product name
    const lowerName = (p.name || "").toLowerCase();
    let bestImg = null;

    for (const mapping of KEYWORD_MAP) {
      if (mapping.keywords.some(kw => lowerName.includes(kw))) {
        bestImg = mapping.image;
        break;
      }
    }

    // If still no specific image, use category fallback
    if (!bestImg) {
      bestImg = CATEGORY_DEFAULT_IMAGE[p.category] || "image/spinach.png";
    }

    if (isSvgOrGeneric || (p.image !== bestImg && bestImg !== CATEGORY_DEFAULT_IMAGE[p.category])) {
      p.image = bestImg;
      await p.save();
      updatedCount++;
    }
  }

  console.log(`Successfully updated ${updatedCount} products with beautiful, authentic high-res food images!`);
  process.exit(0);
}

fixAllProductImages().catch(err => {
  console.error("Error updating images:", err);
  process.exit(1);
});
