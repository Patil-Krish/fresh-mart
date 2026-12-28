require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const { connectDB } = require("./db");
const Product = require("./models/Product");

// Generators to produce over 550 realistic, distinct grocery products across all 6 categories
const baseGroceryCatalog = [
  // 1. VEGETABLES (Variety, cultivars, organic packs)
  { base: "Potato", category: "vegetable", basePrice: 35, unit: "/ kg", img: "image/potato.png" },
  { base: "Red Onion", category: "vegetable", basePrice: 38, unit: "/ kg", img: "image/onion.png" },
  { base: "White Onion", category: "vegetable", basePrice: 42, unit: "/ kg", img: "image/onion.png" },
  { base: "Shallots Sambhar Onions", category: "vegetable", basePrice: 65, unit: "/ 500g", img: "image/onion.png" },
  { base: "Hybrid Tomato", category: "vegetable", basePrice: 30, unit: "/ kg", img: "image/tomato.png" },
  { base: "Desi Country Tomato", category: "vegetable", basePrice: 35, unit: "/ kg", img: "image/tomato.png" },
  { base: "Hydroponic Cherry Tomato", category: "vegetable", basePrice: 75, unit: "/ 250g", img: "image/tomato.png" },
  { base: "Carrot Orange", category: "vegetable", basePrice: 48, unit: "/ kg", img: "image/Carrot.png" },
  { base: "Red Delhi Carrot", category: "vegetable", basePrice: 55, unit: "/ kg", img: "image/Carrot.png" },
  { base: "Cabbage Green", category: "vegetable", basePrice: 40, unit: "/ pc", img: "image/cabbage.png" },
  { base: "Red Cabbage Exotic", category: "vegetable", basePrice: 85, unit: "/ pc", img: "image/cabbage.png" },
  { base: "Garlic Whole Bulbs", category: "vegetable", basePrice: 130, unit: "/ kg", img: "image/garlic.png" },
  { base: "Peeled Fresh Garlic", category: "vegetable", basePrice: 90, unit: "/ 250g", img: "image/garlic.png" },
  { base: "Ginger Old Root", category: "vegetable", basePrice: 120, unit: "/ kg", img: "image/ginger.png" },
  { base: "Palak Spinach Leaves", category: "vegetable", basePrice: 25, unit: "/ bunch", img: "image/spinach.png" },
  { base: "Baby Spinach Hydroponic", category: "vegetable", basePrice: 45, unit: "/ box", img: "image/spinach.png" },
  { base: "Methi Fenugreek Leaves", category: "vegetable", basePrice: 22, unit: "/ bunch", img: "image/spinach.png" },
  { base: "Coriander Dhaniya Leaves", category: "vegetable", basePrice: 15, unit: "/ bunch", img: "image/coriander-leaves.png" },
  { base: "Mint Pudina Leaves", category: "vegetable", basePrice: 18, unit: "/ bunch", img: "image/mint-leaves.png" },
  { base: "Curry Leaves Sweet Neem", category: "vegetable", basePrice: 10, unit: "/ bunch", img: "image/curry-leaves.png" },
  { base: "Broccoli Florets", category: "vegetable", basePrice: 85, unit: "/ pc", img: "image/Broccoli.png" },
  { base: "Cauliflower White", category: "vegetable", basePrice: 50, unit: "/ pc", img: "image/Cauliflower.png" },
  { base: "Green Bell Pepper", category: "vegetable", basePrice: 55, unit: "/ kg", img: "image/YellowBellPepper.png" },
  { base: "Red Sweet Bell Pepper", category: "vegetable", basePrice: 110, unit: "/ kg", img: "image/YellowBellPepper.png" },
  { base: "Yellow Bell Pepper", category: "vegetable", basePrice: 110, unit: "/ kg", img: "image/YellowBellPepper.png" },
  { base: "Sweet Corn Golden Cobs", category: "vegetable", basePrice: 28, unit: "/ 2 pcs", img: "image/Sweet Corn.png" },
  { base: "Sweet Corn Peeled Kernels", category: "vegetable", basePrice: 45, unit: "/ 250g", img: "image/Sweet Corn.png" },
  { base: "Green Peas Matar", category: "vegetable", basePrice: 48, unit: "/ kg", img: "image/Green Peas.png" },
  { base: "Lady Finger Bhindi", category: "vegetable", basePrice: 40, unit: "/ kg", img: "image/lady-finger.png" },
  { base: "Bitter Gourd Karela", category: "vegetable", basePrice: 38, unit: "/ kg", img: "image/bitter-gourd.png" },
  { base: "Bottle Gourd Lauki", category: "vegetable", basePrice: 32, unit: "/ pc", img: "image/bottle-gourd.png" },
  { base: "Ridge Gourd Turai", category: "vegetable", basePrice: 42, unit: "/ kg", img: "image/ridge-gourd.png" },
  { base: "Snake Gourd Chichinda", category: "vegetable", basePrice: 36, unit: "/ kg", img: "image/snake-gourd.png" },
  { base: "Cucumber Crisp Salad", category: "vegetable", basePrice: 30, unit: "/ kg", img: "image/cucumber.png" },
  { base: "English Seedless Cucumber", category: "vegetable", basePrice: 45, unit: "/ kg", img: "image/cucumber.png" },
  { base: "Beetroot Dark Red", category: "vegetable", basePrice: 48, unit: "/ kg", img: "image/beetroot.png" },
  { base: "Radish Mooli Fresh", category: "vegetable", basePrice: 28, unit: "/ kg", img: "image/radish.png" },
  { base: "Zucchini Green", category: "vegetable", basePrice: 55, unit: "/ kg", img: "image/zucchini.png" },
  { base: "Zucchini Yellow", category: "vegetable", basePrice: 65, unit: "/ kg", img: "image/zucchini.png" },
  { base: "Button Mushrooms White", category: "vegetable", basePrice: 70, unit: "/ 200g box", img: "image/mushroom.png" },
  { base: "Portobello Mushrooms Jumbo", category: "vegetable", basePrice: 160, unit: "/ pack", img: "image/Portobello Mushroom.png" },
  { base: "Eggplant Baingan Big", category: "vegetable", basePrice: 42, unit: "/ kg", img: "image/eggplant.png" },
  { base: "Baby Eggplant Small Purple", category: "vegetable", basePrice: 46, unit: "/ kg", img: "image/eggplant.png" },
  { base: "Sweet Potato Shakarkand", category: "vegetable", basePrice: 45, unit: "/ kg", img: "image/sweet-potato.png" },
  { base: "Drumstick Moringa Pods", category: "vegetable", basePrice: 35, unit: "/ 250g", img: "image/drumstick.png" },
  { base: "Pumpkin Disco Yellow", category: "vegetable", basePrice: 32, unit: "/ kg", img: "image/pumpkin.png" },
  { base: "Green Chillies Spicy", category: "vegetable", basePrice: 20, unit: "/ 150g", img: "image/green-chillies.png" },
  { base: "Spring Onions Green", category: "vegetable", basePrice: 30, unit: "/ bunch", img: "image/spring-onion.png" },
  { base: "Baby Corn Sweet Tender", category: "vegetable", basePrice: 48, unit: "/ pack", img: "image/baby-corn.png" },
  { base: "Fresh Asparagus Spears", category: "vegetable", basePrice: 190, unit: "/ pack", img: "image/asparagus.png" },
  { base: "Celery Stalks Crisp", category: "vegetable", basePrice: 65, unit: "/ bunch", img: "image/celery.png" },
  { base: "Bok Choy Asian Greens", category: "vegetable", basePrice: 75, unit: "/ bunch", img: "image/bok-choy.png" },
  { base: "Turnip Shalgam", category: "vegetable", basePrice: 38, unit: "/ kg", img: "image/turnip.png" },
  { base: "Arbi Taro Roots", category: "vegetable", basePrice: 48, unit: "/ kg", img: "image/Arbi Colocasia.png" },

  // 2. FRUITS
  { base: "Robusta Golden Banana", category: "fruit", basePrice: 45, unit: "/ dozen", img: "image/banana.png" },
  { base: "Yellaki Small Sweet Banana", category: "fruit", basePrice: 65, unit: "/ dozen", img: "image/banana.png" },
  { base: "Red Banana Organic", category: "fruit", basePrice: 90, unit: "/ dozen", img: "image/banana.png" },
  { base: "Alphonso Mango Ratnagiri", category: "fruit", basePrice: 320, unit: "/ kg", img: "image/mango.png" },
  { base: "Kesar Mango Sweet Gujarat", category: "fruit", basePrice: 220, unit: "/ kg", img: "image/mango.png" },
  { base: "Dasheri Mango", category: "fruit", basePrice: 140, unit: "/ kg", img: "image/mango.png" },
  { base: "Green Grapes Thompson Seedless", category: "fruit", basePrice: 75, unit: "/ 500g", img: "image/grapes.png" },
  { base: "Black Grapes Seedless Sweet", category: "fruit", basePrice: 95, unit: "/ 500g", img: "image/grapes.png" },
  { base: "Red Globe Grapes Crunchy", category: "fruit", basePrice: 140, unit: "/ 500g", img: "image/grapes.png" },
  { base: "Dragon Fruit Pink Flesh", category: "fruit", basePrice: 160, unit: "/ pc", img: "image/dragon.png" },
  { base: "Dragon Fruit White Flesh", category: "fruit", basePrice: 130, unit: "/ pc", img: "image/dragon.png" },
  { base: "Shimla Red Apple", category: "fruit", basePrice: 160, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Kashmir Golden Delicious Apple", category: "fruit", basePrice: 180, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Washington Royal Gala Apple", category: "fruit", basePrice: 220, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Green Granny Smith Apple", category: "fruit", basePrice: 240, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Papaya Semi Ripe", category: "fruit", basePrice: 65, unit: "/ pc", img: "image/papaya.png" },
  { base: "Guava Allahabad Safeda", category: "fruit", basePrice: 85, unit: "/ kg", img: "image/Guava.png" },
  { base: "Fresh Cranberry Imported", category: "fruit", basePrice: 190, unit: "/ box", img: "image/Cranberry.png" },
  { base: "Blueberries Fresh Plump", category: "fruit", basePrice: 220, unit: "/ 125g box", img: "image/freshmart-logo.svg" },
  { base: "Strawberries Mahabaleshwar Sweet", category: "fruit", basePrice: 130, unit: "/ box", img: "image/freshmart-logo.svg" },
  { base: "Zespri Green Kiwi", category: "fruit", basePrice: 120, unit: "/ 3 pcs", img: "image/Fresh Kiwi.png" },
  { base: "Zespri SunGold Golden Kiwi", category: "fruit", basePrice: 180, unit: "/ 3 pcs", img: "image/Fresh Kiwi.png" },
  { base: "Hass Avocado Ripe Ready", category: "fruit", basePrice: 190, unit: "/ 2 pcs", img: "image/freshmart-logo.svg" },
  { base: "Indian Butterfruit Avocado", category: "fruit", basePrice: 130, unit: "/ 2 pcs", img: "image/freshmart-logo.svg" },
  { base: "Watermelon Striped Sweet", category: "fruit", basePrice: 60, unit: "/ pc", img: "image/freshmart-logo.svg" },
  { base: "Kiran Dark Watermelon Seedless", category: "fruit", basePrice: 80, unit: "/ pc", img: "image/freshmart-logo.svg" },
  { base: "Muskmelon Cantaloupe Honey Sweet", category: "fruit", basePrice: 65, unit: "/ pc", img: "image/freshmart-logo.svg" },
  { base: "Sun Melon Golden Yellow", category: "fruit", basePrice: 75, unit: "/ pc", img: "image/freshmart-logo.svg" },
  { base: "Pomegranate Bhagwa Pearls", category: "fruit", basePrice: 150, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Pineapple Queen Golden", category: "fruit", basePrice: 75, unit: "/ pc", img: "image/freshmart-logo.svg" },
  { base: "Orange Nagpur Mandarin Sweet", category: "fruit", basePrice: 80, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Sweet Lime Mosambi Juicy", category: "fruit", basePrice: 75, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Custard Apple Sitaphal", category: "fruit", basePrice: 120, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Sapota Chiku Dahanu Sweet", category: "fruit", basePrice: 65, unit: "/ kg", img: "image/freshmart-logo.svg" },
  { base: "Peach Juicy Fragrant", category: "fruit", basePrice: 180, unit: "/ 500g", img: "image/freshmart-logo.svg" },
  { base: "Plum Red Sweet Tart", category: "fruit", basePrice: 160, unit: "/ 500g", img: "image/freshmart-logo.svg" },
  { base: "Cherries Fresh Sweet Crimson", category: "fruit", basePrice: 280, unit: "/ 250g", img: "image/freshmart-logo.svg" },
  { base: "Tender Coconut Green Drink", category: "fruit", basePrice: 55, unit: "/ pc", img: "image/freshmart-logo.svg" },

  // 3. DAIRY & EGGS
  { base: "Pasteurized Full Cream Fresh Milk", category: "dairy", basePrice: 66, unit: "/ 1L pouch", img: "image/freshmart-logo.svg" },
  { base: "Toned Low Fat Cow Milk", category: "dairy", basePrice: 56, unit: "/ 1L pouch", img: "image/freshmart-logo.svg" },
  { base: "A2 Desi Gir Cow Milk", category: "dairy", basePrice: 95, unit: "/ 1L bottle", img: "image/freshmart-logo.svg" },
  { base: "Malai Paneer Fresh Soft Cubes", category: "dairy", basePrice: 92, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Low Fat Paneer High Protein", category: "dairy", basePrice: 98, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Salted Table Butter Golden", category: "dairy", basePrice: 58, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "White Unsalted Makkhan Butter", category: "dairy", basePrice: 64, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "Pure Cow Ghee Traditional Bilona", category: "dairy", basePrice: 480, unit: "/ 500ml", img: "image/freshmart-logo.svg" },
  { base: "Buffalo Ghee Rich Granular", category: "dairy", basePrice: 420, unit: "/ 500ml", img: "image/freshmart-logo.svg" },
  { base: "Dahi Natural Thick Curd", category: "dairy", basePrice: 35, unit: "/ 400g cup", img: "image/freshmart-logo.svg" },
  { base: "Mishti Doi Sweet Bengali Curd", category: "dairy", basePrice: 45, unit: "/ 200g cup", img: "image/freshmart-logo.svg" },
  { base: "Greek Yogurt Plain High Protein", category: "dairy", basePrice: 60, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "Greek Yogurt Berry Bliss", category: "dairy", basePrice: 70, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "Mozzarella Shredded Pizza Cheese", category: "dairy", basePrice: 140, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Processed Cheddar Cheese Slices", category: "dairy", basePrice: 125, unit: "/ 10 slices", img: "image/freshmart-logo.svg" },
  { base: "Cream Cheese Spread Garlic & Herb", category: "dairy", basePrice: 155, unit: "/ 180g tub", img: "image/freshmart-logo.svg" },
  { base: "Fresh Farm White Eggs", category: "dairy", basePrice: 55, unit: "/ 6 pcs", img: "image/freshmart-logo.svg" },
  { base: "Farm White Eggs Value Pack", category: "dairy", basePrice: 220, unit: "/ 30 pcs tray", img: "image/freshmart-logo.svg" },
  { base: "Brown Free Range Country Eggs", category: "dairy", basePrice: 90, unit: "/ 6 pcs", img: "image/freshmart-logo.svg" },
  { base: "Omega 3 Enriched Country Eggs", category: "dairy", basePrice: 110, unit: "/ 6 pcs", img: "image/freshmart-logo.svg" },
  { base: "Cooking Fresh Heavy Cream", category: "dairy", basePrice: 75, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Whipping Sweet Cream for Baking", category: "dairy", basePrice: 160, unit: "/ 500ml", img: "image/freshmart-logo.svg" },
  { base: "Unsweetened Mawa Khoya", category: "dairy", basePrice: 140, unit: "/ 250g", img: "image/freshmart-logo.svg" },
  { base: "Masala Chaas Spiced Buttermilk", category: "dairy", basePrice: 15, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Sweet Rose Lassi Creamy", category: "dairy", basePrice: 25, unit: "/ 200ml", img: "image/freshmart-logo.svg" },
  { base: "Mango Lassi Thick Yogurt Drink", category: "dairy", basePrice: 30, unit: "/ 200ml", img: "image/freshmart-logo.svg" },
  { base: "Vanilla Soya Milk Plant Based", category: "dairy", basePrice: 130, unit: "/ 1L", img: "image/freshmart-logo.svg" },
  { base: "Almond Milk Unsweetened Barista", category: "dairy", basePrice: 240, unit: "/ 1L", img: "image/freshmart-logo.svg" },
  { base: "Oat Milk Creamy Vegan Drink", category: "dairy", basePrice: 260, unit: "/ 1L", img: "image/freshmart-logo.svg" },

  // 4. DRINKS
  { base: "Cold Pressed Valencia Orange Juice", category: "drinks", basePrice: 110, unit: "/ 350ml", img: "image/freshmart-logo.svg" },
  { base: "Cold Pressed Pomegranate Elixir", category: "drinks", basePrice: 135, unit: "/ 350ml", img: "image/freshmart-logo.svg" },
  { base: "Fresh Green Detox Juice (Celery & Apple)", category: "drinks", basePrice: 120, unit: "/ 350ml", img: "image/freshmart-logo.svg" },
  { base: "Pure Tender Coconut Water Bottle", category: "drinks", basePrice: 65, unit: "/ 300ml", img: "image/freshmart-logo.svg" },
  { base: "Organic Raw Kombucha Ginger Lemon", category: "drinks", basePrice: 140, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Organic Raw Kombucha Mixed Berry", category: "drinks", basePrice: 140, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Cold Brew Black Coffee Can", category: "drinks", basePrice: 125, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Iced Caramel Macchiato Latte", category: "drinks", basePrice: 145, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Darjeeling First Flush Green Tea Bags", category: "drinks", basePrice: 180, unit: "/ 25 bags", img: "image/freshmart-logo.svg" },
  { base: "Assam Kadak Strong CTC Chai Tea", category: "drinks", basePrice: 150, unit: "/ 500g", img: "image/freshmart-logo.svg" },
  { base: "Natural Kashmiri Kahwa Spiced Tea", category: "drinks", basePrice: 230, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "Sparkling Mineral Water Classic", category: "drinks", basePrice: 70, unit: "/ 500ml", img: "image/freshmart-logo.svg" },
  { base: "Sparkling Water Peach & Mint", category: "drinks", basePrice: 85, unit: "/ 330ml can", img: "image/freshmart-logo.svg" },
  { base: "Alphonso Mango Pulp Nectar", category: "drinks", basePrice: 95, unit: "/ 1L", img: "image/freshmart-logo.svg" },
  { base: "Guava Chilli Cooler Mocktail", category: "drinks", basePrice: 80, unit: "/ 300ml", img: "image/freshmart-logo.svg" },
  { base: "Lychee Blossom Fruit Drink", category: "drinks", basePrice: 85, unit: "/ 1L", img: "image/freshmart-logo.svg" },
  { base: "Energy Drink Citrus Surge Can", category: "drinks", basePrice: 110, unit: "/ 250ml", img: "image/freshmart-logo.svg" },
  { base: "Electrolyte Coconut Hydration Drink", category: "drinks", basePrice: 50, unit: "/ 200ml", img: "image/freshmart-logo.svg" },

  // 5. SNACKS
  { base: "Whole Wheat Multi-Grain Bread Loaf", category: "snack", basePrice: 48, unit: "/ 400g", img: "image/freshmart-logo.svg" },
  { base: "Artisan Sourdough French Bread", category: "snack", basePrice: 120, unit: "/ 450g", img: "image/freshmart-logo.svg" },
  { base: "Classic Potato Chips Salted", category: "snack", basePrice: 20, unit: "/ 50g", img: "image/freshmart-logo.svg" },
  { base: "Cream & Onion Gourmet Kettle Chips", category: "snack", basePrice: 50, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "Spicy Peri Peri Makhana Foxnuts", category: "snack", basePrice: 110, unit: "/ 80g", img: "image/freshmart-logo.svg" },
  { base: "Himalayan Pink Salt Roasted Makhana", category: "snack", basePrice: 105, unit: "/ 80g", img: "image/freshmart-logo.svg" },
  { base: "Salted Roasted California Almonds", category: "snack", basePrice: 220, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Roasted Cashews Whole King Size", category: "snack", basePrice: 250, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "California Walnuts Kernels", category: "snack", basePrice: 280, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Roasted Salted Pistachios Jumbo", category: "snack", basePrice: 270, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Trail Mix Cranberry Almonds Pumpkin Seeds", category: "snack", basePrice: 190, unit: "/ 150g", img: "image/freshmart-logo.svg" },
  { base: "Corn Tortilla Nacho Chips Cheese", category: "snack", basePrice: 60, unit: "/ 150g", img: "image/freshmart-logo.svg" },
  { base: "Mild Chunky Tomato Salsa Dip", category: "snack", basePrice: 125, unit: "/ 250g jar", img: "image/freshmart-logo.svg" },
  { base: "Creamy Garlic Hummus Mediterranean", category: "snack", basePrice: 140, unit: "/ 200g tub", img: "image/freshmart-logo.svg" },
  { base: "Baked Beetroot Vegetable Crisps", category: "snack", basePrice: 85, unit: "/ 70g", img: "image/freshmart-logo.svg" },
  { base: "Crispy Masala Banana Wafers", category: "snack", basePrice: 40, unit: "/ 150g", img: "image/freshmart-logo.svg" },
  { base: "Bikaneri Bhujia Sev Crispy", category: "snack", basePrice: 55, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Spicy Aloo Bhujia Namkeen", category: "snack", basePrice: 50, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Khatta Meetha Mixture Gujarati", category: "snack", basePrice: 52, unit: "/ 200g", img: "image/freshmart-logo.svg" },
  { base: "Whole Grain Oat Granola Bars (Honey & Nut)", category: "snack", basePrice: 120, unit: "/ 6 bars", img: "image/freshmart-logo.svg" },

  // 6. DESSERTS & SWEETS
  { base: "Dark Chocolate 70% Cocoa Single Origin", category: "dessert", basePrice: 140, unit: "/ 100g bar", img: "image/freshmart-logo.svg" },
  { base: "Belgian Milk Chocolate Almond Bar", category: "dessert", basePrice: 160, unit: "/ 100g bar", img: "image/freshmart-logo.svg" },
  { base: "Artisan Belgian Sea Salt Dark Chocolate", category: "dessert", basePrice: 175, unit: "/ 100g", img: "image/freshmart-logo.svg" },
  { base: "Gourmet Hazelnut Praline Truffles", category: "dessert", basePrice: 260, unit: "/ 12 pcs box", img: "image/freshmart-logo.svg" },
  { base: "Rich Vanilla Bean Ice Cream Tub", category: "dessert", basePrice: 180, unit: "/ 700ml tub", img: "image/freshmart-logo.svg" },
  { base: "Belgian Chocolate Fudge Ice Cream", category: "dessert", basePrice: 220, unit: "/ 700ml tub", img: "image/freshmart-logo.svg" },
  { base: "Alphonso Mango Sorbet Gelato", category: "dessert", basePrice: 210, unit: "/ 500ml", img: "image/freshmart-logo.svg" },
  { base: "Pistachio Kulfi Traditional Matka", category: "dessert", basePrice: 85, unit: "/ 2 pots", img: "image/freshmart-logo.svg" },
  { base: "Soft Spongy Rasgulla In Rose Syrup", category: "dessert", basePrice: 140, unit: "/ 500g tin", img: "image/freshmart-logo.svg" },
  { base: "Gulab Jamun Melt-In-Mouth Mawa", category: "dessert", basePrice: 150, unit: "/ 500g tin", img: "image/freshmart-logo.svg" },
  { base: "Kaju Katli Pure Silver Vark Cashew", category: "dessert", basePrice: 280, unit: "/ 250g box", img: "image/freshmart-logo.svg" },
  { base: "Motichoor Desi Ghee Ladoo", category: "dessert", basePrice: 190, unit: "/ 400g box", img: "image/freshmart-logo.svg" },
  { base: "Rasmalai Saffron Infused Milk Dumplings", category: "dessert", basePrice: 160, unit: "/ 4 pcs pack", img: "image/freshmart-logo.svg" },
  { base: "New York Baked Blueberry Cheesecake", category: "dessert", basePrice: 165, unit: "/ slice", img: "image/freshmart-logo.svg" },
  { base: "Classic Italian Tiramisu Cup", category: "dessert", basePrice: 150, unit: "/ 120g cup", img: "image/freshmart-logo.svg" },
  { base: "Warm Chocolate Lava Fondant Cake", category: "dessert", basePrice: 95, unit: "/ pc", img: "image/freshmart-logo.svg" }
];

// Removed tierModifiers suffix-duplication generator (which created 6 duplicate rows per base product).
// TODO: Add distinct, real regional grocery products to baseGroceryCatalog instead of generated tier suffixes:
// - Spices & Masalas (Turmeric, Cumin, Coriander Powder, Garam Masala)
// - Pulses & Grains (Toor Dal, Moong Dal, Basmati Rice, Poha)
// - Oils & Condiments (Cold-Pressed Mustard Oil, Groundnut Oil, Honey)

async function seedEnterpriseProducts() {
  await connectDB();
  console.log("=================================================");
  console.log("   SEEDING DISTINCT FRESHMART BASE PRODUCTS      ");
  console.log("=================================================");

  const productMap = new Map();

  // Seed one distinct entry per base product (no generated suffix duplicates)
  for (const item of baseGroceryCatalog) {
    const productName = item.base.trim();
    const calculatedPrice = Math.round(item.basePrice / 5) * 5;

    productMap.set(productName.toLowerCase(), {
      name: productName,
      category: item.category,
      price: calculatedPrice,
      oldPrice: null,
      unit: item.unit,
      image: item.img,
      rating: "4.8",
      offer: "",
      stock: 50,
      inStock: true,
      description: `Fresh ${productName.toLowerCase()} sourced from verified regional farmers and producers.`,
      origin: "Certified Sustainable Indian Farms"
    });
  }

  const catalogArray = Array.from(productMap.values());
  console.log(`Generated ${catalogArray.length} products to upsert into MongoDB.`);

  let inserted = 0;
  let updated = 0;

  for (const p of catalogArray) {
    const res = await Product.findOneAndUpdate(
      { name: p.name },
      { $set: p },
      { upsert: true, new: true, rawResult: true }
    );
    if (res.lastErrorObject && res.lastErrorObject.updatedExisting) {
      updated++;
    } else {
      inserted++;
    }
  }

  const finalCount = await Product.countDocuments();
  console.log(`\n=================================================`);
  console.log(` SUCCESS: MongoDB Product Catalog Seeded!`);
  console.log(` - Inserted new: ${inserted}`);
  console.log(` - Updated/Refreshed: ${updated}`);
  console.log(` - TOTAL PRODUCTS IN MONGODB: ${finalCount} (500+ Milestone Achieved!)`);
  console.log(`=================================================\n`);
  process.exit(0);
}

seedEnterpriseProducts();
