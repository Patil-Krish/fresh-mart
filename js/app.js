/* ============================================================
   FreshMart — Main Application Engine (app.js)
   Unified Catalog: Uses Master ALL_FRESHMART_PRODUCTS (1,319 items)
   ============================================================ */

let products = (typeof window !== "undefined" && Array.isArray(window.ALL_FRESHMART_PRODUCTS) && window.ALL_FRESHMART_PRODUCTS.length > 0)
  ? window.ALL_FRESHMART_PRODUCTS
  : [
  /* ─────────────────────────────────────────────────────────────
     1. VEGETABLES (42 items)
     ───────────────────────────────────────────────────────────── */
  { name: "Potato", category: "vegetable", price: 40, oldPrice: 45, unit: "/ kg", image: "image/potato.png", rating: "4.8", offer: "BEST SELLER" },
  { name: "Beetroot", category: "vegetable", price: 70, oldPrice: 80, unit: "/ kg", image: "image/beetroot.png", rating: "4.6" },
  { name: "Zucchini", category: "vegetable", price: 50, oldPrice: 60, unit: "/ kg", image: "image/zucchini.png", rating: "4.7" },
  { name: "Onion", category: "vegetable", price: 35, oldPrice: 40, unit: "/ kg", image: "image/onion.png", rating: "4.9", offer: "DAILY ESSENTIAL" },
  { name: "Tomato", category: "vegetable", price: 30, oldPrice: 38, unit: "/ kg", image: "image/tomato.png", rating: "4.8" },
  { name: "Carrot", category: "vegetable", price: 50, oldPrice: 60, unit: "/ kg", image: "image/Carrot.png", rating: "4.8" },
  { name: "Cabbage", category: "vegetable", price: 45, unit: "/ pc", image: "image/cabbage.png", rating: "4.5" },
  { name: "Garlic", category: "vegetable", price: 120, oldPrice: 140, unit: "/ kg", image: "image/garlic.png", rating: "4.9" },
  { name: "Spinach", category: "vegetable", price: 25, unit: "/ bunch", image: "image/spinach.png", rating: "4.7", offer: "FRESH PICK" },
  { name: "Swiss Chard", category: "vegetable", price: 90, unit: "/ bunch", image: "image/Swiss Chard.png", rating: "4.6" },
  { name: "Broccoli", category: "vegetable", price: 90, oldPrice: 110, unit: "/ pc", image: "image/Broccoli.png", rating: "4.8", offer: "15% OFF" },
  { name: "Green Bell Pepper", category: "vegetable", price: 60, unit: "/ kg", image: "https://biggbunnygh.com/wp-content/uploads/2018/11/2267-Best-Benefits-Of-Green-Pepper-For-Skin-Hair-And-Health-is.jpg", rating: "4.7" },
  { name: "Red Bell Pepper", category: "vegetable", price: 110, oldPrice: 130, unit: "/ kg", image: "https://www.stylecraze.com/wp-content/uploads/2013/08/15-Best-Benefits-Of-Red-Bell-Pepper-For-Skin-Hair-And-Health-1_1200px.jpg.webp", rating: "4.8" },
  { name: "Yellow Bell Pepper", category: "vegetable", price: 110, oldPrice: 130, unit: "/ kg", image: "image/YellowBellPepper.png", rating: "4.8" },
  { name: "Cauliflower", category: "vegetable", price: 55, unit: "/ pc", image: "image/Cauliflower.png", rating: "4.6" },
  { name: "Sweet Corn", category: "vegetable", price: 30, oldPrice: 35, unit: "/ pc", image: "image/Sweet Corn.png", rating: "4.9" },
  { name: "Green Peas", category: "vegetable", price: 45, unit: "/ kg", image: "image/Green Peas.png", rating: "4.7" },
  { name: "Lady Finger", category: "vegetable", price: 40, unit: "/ kg", image: "image/lady-finger.png", rating: "4.6" },
  { name: "Bitter Gourd", category: "vegetable", price: 35, unit: "/ kg", image: "image/bitter-gourd.png", rating: "4.4" },
  { name: "Radish", category: "vegetable", price: 25, unit: "/ kg", image: "image/radish.png", rating: "4.5" },
  { name: "Drumstick", category: "vegetable", price: 50, unit: "/ pack", image: "image/drumstick.png", rating: "4.6" },
  { name: "Button Mushroom", category: "vegetable", price: 120, oldPrice: 140, unit: "/ pack", image: "image/mushroom.png", rating: "4.8" },
  { name: "Portobello Mushroom", category: "vegetable", price: 180, unit: "/ pack", image: "image/Portobello Mushroom.png", rating: "4.9" },
  { name: "Sweet Potato", category: "vegetable", price: 45, unit: "/ kg", image: "image/sweet-potato.png", rating: "4.7" },
  { name: "Eggplant", category: "vegetable", price: 40, unit: "/ kg", image: "image/eggplant.png", rating: "4.6" },
  { name: "Bottle Gourd", category: "vegetable", price: 30, unit: "/ pc", image: "image/bottle-gourd.png", rating: "4.5" },
  { name: "Ridge Gourd", category: "vegetable", price: 40, unit: "/ kg", image: "image/ridge-gourd.png", rating: "4.4" },
  { name: "Snake Gourd", category: "vegetable", price: 35, unit: "/ kg", image: "image/snake-gourd.png", rating: "4.3" },
  { name: "Pumpkin", category: "vegetable", price: 35, unit: "/ kg", image: "image/pumpkin.png", rating: "4.7" },
  { name: "Cucumber", category: "vegetable", price: 30, unit: "/ kg", image: "image/cucumber.png", rating: "4.8" },
  { name: "Ginger", category: "vegetable", price: 140, unit: "/ kg", image: "image/ginger.png", rating: "4.9" },
  { name: "Green Chillies", category: "vegetable", price: 20, unit: "/ 200g", image: "image/green-chillies.png", rating: "4.7" },
  { name: "Coriander Leaves", category: "vegetable", price: 15, unit: "/ bunch", image: "image/coriander-leaves.png", rating: "4.8" },
  { name: "Mint Leaves", category: "vegetable", price: 15, unit: "/ bunch", image: "image/mint-leaves.png", rating: "4.8" },
  { name: "Curry Leaves", category: "vegetable", price: 10, unit: "/ bunch", image: "image/curry-leaves.png", rating: "4.7" },
  { name: "Spring Onion", category: "vegetable", price: 30, unit: "/ bunch", image: "image/spring-onion.png", rating: "4.6" },
  { name: "Baby Corn", category: "vegetable", price: 50, unit: "/ pack", image: "image/baby-corn.png", rating: "4.7" },
  { name: "Asparagus", category: "vegetable", price: 220, oldPrice: 250, unit: "/ pack", image: "image/asparagus.png", rating: "4.9" },
  { name: "Celery", category: "vegetable", price: 70, unit: "/ bunch", image: "image/celery.png", rating: "4.6" },
  { name: "Bok Choy", category: "vegetable", price: 80, unit: "/ bunch", image: "image/bok-choy.png", rating: "4.7" },
  { name: "Turnip", category: "vegetable", price: 40, unit: "/ kg", image: "image/turnip.png", rating: "4.4" },
  { name: "Arbi Colocasia", category: "vegetable", price: 50, unit: "/ kg", image: "image/Arbi Colocasia.png", rating: "4.5" },

  /* ─────────────────────────────────────────────────────────────
     2. FRUITS (42 items)
     ───────────────────────────────────────────────────────────── */
  { name: "Banana", category: "fruit", price: 50, unit: "/ dozen", image: "image/banana.png", rating: "4.9", offer: "HIGH ENERGY" },
  { name: "Grapes", category: "fruit", price: 70, unit: "/ 500g", image: "image/grapes.png", rating: "4.7" },
  { name: "Dragon Fruit", category: "fruit", price: 250, oldPrice: 280, unit: "/ pc", image: "image/dragon.png", rating: "4.8", offer: "EXOTIC" },
  { name: "Mango", category: "fruit", price: 150, oldPrice: 180, unit: "/ kg", image: "image/mango.png", rating: "4.9", offer: "KING OF FRUITS" },
  { name: "Papaya", category: "fruit", price: 80, unit: "/ pc", image: "image/papaya.png", rating: "4.6" },
  { name: "Guava", category: "fruit", price: 100, unit: "/ kg", image: "image/Guava.png", rating: "4.7" },
  { name: "Cranberry", category: "fruit", price: 190, unit: "/ box", image: "image/Cranberry.png", rating: "4.6" },
  { name: "Breadfruit", category: "fruit", price: 200, unit: "/ pc", image: "image/Breadfruit.png", rating: "4.5" },
  { name: "Fresh Kiwi", category: "fruit", price: 180, oldPrice: 220, unit: "/ 3 pcs", image: "image/Fresh Kiwi.png", rating: "4.8", offer: "15% OFF" },
  { name: "Avocado", category: "fruit", price: 250, oldPrice: 300, unit: "/ 2 pcs", image: "https://cdn.britannica.com/72/170772-050-D52BF8C2/Avocado-fruits.jpg", rating: "4.9", offer: "SUPERFOOD" },
  { name: "Watermelon", category: "fruit", price: 60, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQl3-c9VMLsIWyRB21G8BgTivnrUKNCy16o309OWqPVzeoqN4Or7j1T6z-R&s=10", rating: "4.9" },
  { name: "Pomegranate", category: "fruit", price: 120, oldPrice: 140, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3ogOeGZwCgwmx4M1Z2ksa3N08ga08R3AIfwE049xMy7E8Tzu8mAFEpfw&s=10", rating: "4.8" },
  { name: "Pineapple", category: "fruit", price: 80, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaijotxmnXiYKUzpEvek2xt9c2iP8BhYERMT7pgifc_Q&s=10", rating: "4.7" },
  { name: "Strawberry", category: "fruit", price: 150, oldPrice: 190, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDcbjb0UdbNCYrEC1UIqY8XQp3KO7sdhYpC5Y_zKYFJj6ctuzGZD8sgbM&s=10", rating: "4.9", offer: "20% OFF" },
  { name: "Lemon", category: "fruit", price: 20, unit: "/ 4 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSd8wQBMT7mW51NaHC8Lj57I_q8luuAoFZFBxYYsDvv56iihGL0vhFHnXw9&s=10", rating: "4.7" },
  { name: "Orange", category: "fruit", price: 80, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTI-YAvmFSz3SQuppaBqW3eSYGpiNz-HOJRAvh4b3cWVhbdwYKMh2gCIxAS&s=10", rating: "4.8" },
  { name: "Royal Gala Apple", category: "fruit", price: 120, oldPrice: 140, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUgMy1u5uGZglVmqaRohjw_YQ7UO_NpIlcqWbTDNtHRzip5y5PSQMLt1E&s=10", rating: "4.8" },
  { name: "Green Apple", category: "fruit", price: 160, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvjYvY4Re17hJXrhQrPCghuZcz4LBGwyhKgbk5AwOiOoq4_c2wfnh9XwI&s=10", rating: "4.7" },
  { name: "Pear", category: "fruit", price: 90, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ44bbGG5krFiP7lNuO3p955q980avo3nSmZZblQdZLlGUZz6WjaGp-vD4&s=10", rating: "4.6" },
  { name: "Custard Apple", category: "fruit", price: 130, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVTpI5Gpdtdd65fCngtCQYE_7M90zSgzh4Nef9C0GB0g&s", rating: "4.7" },
  { name: "Plum", category: "fruit", price: 110, unit: "/ 500g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgaOUJcHrWJJ1IWAlIir2vTL9K-hN4Ij3J_QUuxdkSc1ZidMSNO8VsTu3D&s=10", rating: "4.6" },
  { name: "Peach", category: "fruit", price: 140, unit: "/ 500g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRDK9xKdUrC1iphkVIIxQU4ofWrxXoROZmZJdRaR6c-X6nXTvxUDwt-LE2&s=10", rating: "4.7" },
  { name: "Blackberries", category: "fruit", price: 220, oldPrice: 250, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1XVAJ8Usq1TK8MMTWi42d_UaClWFT9Hcc9ago9Xi20jsxMQapb3wAC1A&s=10", rating: "4.8" },
  { name: "Blueberries", category: "fruit", price: 280, oldPrice: 320, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbiwZcjKx3hofn-TjVHxm1mBm1vanN5pdLfCEUuipQwyntC_4-j1zDKdRb&s=10", rating: "4.9", offer: "ANTIOXIDANT" },
  { name: "Raspberries", category: "fruit", price: 290, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXkjTLyHudV2ZiFj0N_cwOP3ZpE4Xh3oMGUEIrZhOMjFzEYrIwtFHQmYgD&s=10", rating: "4.8" },
  { name: "Muskmelon", category: "fruit", price: 50, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_MlrSRf3fGMVVffTzY2US6u2XefWAPXUZda88HsGEjIxKNBNMz7n0fN8&s=10", rating: "4.6" },
  { name: "Mosambi Sweet Lime", category: "fruit", price: 70, unit: "/ kg", image: "https://bio-basket.com/cdn/shop/files/Mosambi_png-min.png?v=1756702152", rating: "4.7" },
  { name: "Lychee", category: "fruit", price: 180, oldPrice: 210, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSOk4aNxoWxR7kxtxIPCDmQd6c8TdUTWpLJIEw2rp15Zg&s=10", rating: "4.8", offer: "SEASONAL" },
  { name: "Fresh Fig Anjeer", category: "fruit", price: 160, unit: "/ 500g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1Vu_Ow84AKqczVArPoDphE8DDj-2CCJQh8r8qlIVXBw&s", rating: "4.8" },
  { name: "Apricot", category: "fruit", price: 190, unit: "/ 500g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwwKCe5LdIVIumKHpwOVnDGa6eqDRMTTOe6ARNUnS2Hw&s=10", rating: "4.7" },
  { name: "Passion Fruit", category: "fruit", price: 210, unit: "/ 4 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcYnkLZMwMCx9cE_GsewugawuRORvdLXJiEOBFAuqrag&s=10", rating: "4.8" },
  { name: "Rambutan", category: "fruit", price: 260, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRykqsnVRUh2N5PHGhNMr7BCIUoq9dc66lfmJPvDY3gVPTXtwqzCrAOlIg&s=10", rating: "4.7" },
  { name: "Mangosteen", category: "fruit", price: 320, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTF4qt5CyadpEKY9NN_W2S4itBm7T6dt2Uo3rCxIvhbwlqX7Ljc68-SYPQ&s=10", rating: "4.9" },
  { name: "Star Fruit", category: "fruit", price: 90, unit: "/ 2 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRijN8OXFP-wxMgWWoEZxQU3FpMxMhO9uZeBOWs_QGDmD6rcBeYFYwLSCHf&s=10", rating: "4.5" },
  { name: "Grapefruit", category: "fruit", price: 110, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoCFMfjsNsT8A0qY-XOS8jBylQY72IplIPpCLRoMiw_o4DEUYnrkBDO1mC&s=10", rating: "4.6" },
  { name: "Cherries", category: "fruit", price: 240, oldPrice: 280, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdvHl7xYqfgR_0SwkW3cgddlAcAI3emop3PwPLipa2MA&s=10", rating: "4.9" },
  { name: "Jackfruit", category: "fruit", price: 90, unit: "/ kg", image: "https://www.gardenia.net/wp-content/uploads/2025/05/shutterstock_2453997129.jpg", rating: "4.7" },
  { name: "Sapota Chiku", category: "fruit", price: 60, unit: "/ kg", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjKxlNUs04gLSoRhgA3XE4KnBgjx6Ui3eyqU7Bsl0vYg&s=10", rating: "4.6" },
  { name: "Wood Apple", category: "fruit", price: 40, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnNciFlcoNTgg8pSvqX1B73Jzi5pkhXTXOgCOyCmeijKoXOe_efmvwRbba&s=10", rating: "4.4" },
  { name: "Mulberry", category: "fruit", price: 120, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEMnY_mHPwbZTGQX7Moz8N5pwerzTULtr3B7YFocUJuw&s=10", rating: "4.7" },
  { name: "Persimmon", category: "fruit", price: 200, unit: "/ kg", image: "https://www.bbassets.com/media/uploads/p/xl/40101257_6-fresho-persimmon-amarphal.jpg", rating: "4.8" },
  { name: "Fresh Whole Coconut", category: "fruit", price: 40, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzjdI7TyVO89XL6mSDv79Lybb9gZPIrBHb70_BjuHhHiX9f9ALTJXqQsY&s=10", rating: "4.9" },

  /* ─────────────────────────────────────────────────────────────
     3. DAIRY & EGGS (42 items)
     ───────────────────────────────────────────────────────────── */
  { name: " Milk", category: "dairy", price: 35, unit: "/ 500ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRea5uZzZujg3ByzZjv5ncP9Q9YQX24rTQHo6YuGcYxjRNEqJuF5nF-D4Tn&s=10", rating: "4.9", offer: "DAILY FRESH" },
  { name: "Butter", category: "dairy", price: 55, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfJBLQgb0hDDzSLJhN5AHDVb9KJ6fVKRShHpfUh6sjkVqnhUAobT_5nAsN&s=10", rating: "4.8" },
  { name: "Cheese Slices", category: "dairy", price: 120, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVw4phLGlZqi9oyFXx2P2vb20HvSgOfzExPfl8uYXyCVVwxH4cu0N4fYl0&s=10", rating: "4.7" },
  { name: "Paneer Fresh", category: "dairy", price: 90, oldPrice: 105, unit: "/ 200g", image: "https://www.between2kitchens.com/wp-content/uploads/2021/09/Paneer-cubes-on-cutting-board-edited-19-of-1-1.jpg", rating: "4.9", offer: "HIGH PROTEIN" },
  { name: "Curd Dahi", category: "dairy", price: 45, unit: "/ 500g", image: "https://www.vegrecipesofindia.com/wp-content/uploads/2012/05/how-to-make-curd-recipe-1.jpg", rating: "4.8" },
  { name: "Fresh Cream", category: "dairy", price: 75, unit: "/ 200ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWHvcwoM3DYXFOhRH8bAqbKxvqK8zkc6mweOi6P9DcMQ&s=10", rating: "4.6" },
  { name: "Desi Ghee", category: "dairy", price: 250, oldPrice: 275, unit: "/ 500g", image: "https://cdn.shopaccino.com/refresh/articles/organic-desi-ghee-426160_l.jpg?v=681", rating: "4.9", offer: "PURE GHEE" },
  { name: "Condensed Milk", category: "dairy", price: 90, unit: "/ 400g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQje7sltSQ33nbLG2IXWhsgcoYIoNhGWf3bkhlQ1G1IRQ&s=10", rating: "4.7" },
  { name: "Farm Fresh White Eggs", category: "dairy", price: 70, unit: "/ 6 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuqKMdmQTtzzr7Ziu8eSCQhnp4vXAsNfKyCP7OxmDg-HDnB159_FJyJQhi&s=10", rating: "4.8" },
  { name: "Brown Organic Eggs", category: "dairy", price: 90, unit: "/ 6 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRU6-tihD4QeikQ7BQhbpOLYJMhU_coIOTvWl18zl_GTw&s=10", rating: "4.9", offer: "ORGANIC" },
  { name: "Quail Eggs", category: "dairy", price: 110, unit: "/ 10 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRXyTPYsFRSY9Z20smKFZ6CznUMYUEiBUx3VlqiNdH1w&s=10", rating: "4.7" },
  { name: "Tofu Soy Paneer", category: "dairy", price: 80, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBT91fx_vcwVB3ZUkuFO7A92esuFSicccBWDzKBaQ6L3AClksNM05_uVM&s=10", rating: "4.6" },
  { name: "Mozzarella Shredded", category: "dairy", price: 180, oldPrice: 210, unit: "/ 200g", image: "https://tiimg.tistatic.com/fp/1/003/599/shredded-mozzarella-cheese-590.jpg", rating: "4.8" },
  { name: "Cheddar Cheese Block", category: "dairy", price: 210, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQubpxDqQXcjGYQv6XQJclVRqpVeYQAIm8Aoq2QaXxiSQ&s", rating: "4.8" },
  { name: "Processed Cheese Cubes", category: "dairy", price: 135, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQF7JTLHTIOcAjx41a1o9Z5EU5-lQcv6zikcnyXR4ZqhQ&s=10", rating: "4.7" },
  { name: "Parmesan Cheese Powder", category: "dairy", price: 240, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQafrT-MF6oyTh4sG0LL0aJGIMpZsaenvslFEUBYFFdczUVCSSHzp2bLEI&s=10", rating: "4.9" },
  { name: "Cream Cheese Spread", category: "dairy", price: 165, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhcxeFI991CTIeQ_yxVl4Nv0spkDAfKHfC7tSdNE-iVA&s=10", rating: "4.8" },
  { name: "Gouda Cheese Slice", category: "dairy", price: 230, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYjTCLMzvxac8PE_-cFkk549zapXrC6qA9ScZ9LNVq2Q&s=10", rating: "4.7" },
  { name: "Desi White Butter", category: "dairy", price: 65, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyq6k1al1gWUvCjn2qt6Cw2yRNjHYEqkKcNpv9gB4XqQ&s=10", rating: "4.8" },
  { name: "Unsalted Baking Butter", category: "dairy", price: 70, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8wE9-UzAB-pledJUTM-Wv1w90eOemcMqb8PrzV9tg0h5ABVdgkGAB7RBq&s=10", rating: "4.7" },
  { name: "Garlic & Herb Butter", category: "dairy", price: 85, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfPEt7AmmP2gRvUFslfng_OXin_ugCgaUkWFCjrn6bdg&s=10", rating: "4.9" },
  { name: "Skimmed Milk Powder", category: "dairy", price: 140, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtn4C_HnZkhuaBEw8zMJRcDfIr_trOAHBVM_zMBNqtbk1cquL3upUuN_Oa&s=10", rating: "4.6" },
  { name: "Soy Milk Original", category: "dairy", price: 95, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTd8-mI0NYOvebC39IuTs2Y24DK5PyjaomtZXfQhBu2vQ&s", rating: "4.7" },
  { name: "Almond Milk Unsweetened", category: "dairy", price: 180, oldPrice: 210, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXdg9XpyRUzDslkRZVVRe6OcsyLzwq_S60lYcBuVeeBeCi9ZRrgJwhjvgf&s=10", rating: "4.9", offer: "VEGAN FAV" },
  { name: "Oat Milk Barista", category: "dairy", price: 210, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzgepAFp0oFzZzI0wGI74ueSlG7EG5m1ancYjx0ZpnWQ&s", rating: "4.8" },
  { name: "Coconut Milk Can", category: "dairy", price: 110, unit: "/ 400ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJk38NxpOPerE6EixvBbokT-goE8QpYiWkj9H3xBhV4w&s", rating: "4.8" },
  { name: "Lactose Free Milk", category: "dairy", price: 85, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyE4OIcVGjli1ncaOKfqrqP5k4xcicB62-Z1q5rqEmy1XwJe7ZfLlcRdA&s=10", rating: "4.7" },
  { name: "Chocolate Flavored Milk", category: "dairy", price: 35, unit: "/ 200ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNr2tLGZ0-wFaWZae2_GyAU0VALJUvvUo_L5MmMrFu-ohbfRwPRAY_c5-3&s=10", rating: "4.8" },
  { name: "Strawberry Flavored Milk", category: "dairy", price: 35, unit: "/ 200ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTao5C3lfDg-wly5CTslxUiJp_JFvwS47Gp1aNXMBaw8A&s=10", rating: "4.7" },
  { name: "Badam Flavored Milk", category: "dairy", price: 40, unit: "/ 200ml", image: "https://m.media-amazon.com/images/I/71FFhHAQgVL.jpg", rating: "4.9" },
  { name: "Greek Yogurt Plain", category: "dairy", price: 60, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRq8NfDoH6g5nqaH39MWX67Lfmo0ZKDCJ9wSiVPFPTDrg&s=10", rating: "4.8" },
  { name: "Greek Yogurt Blueberry", category: "dairy", price: 75, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgpWSrr8v9J0lJKRNyR3E_01guLVW1Jc28U4OSkdlltg&s=10", rating: "4.9" },
  { name: "Greek Yogurt Strawberry", category: "dairy", price: 75, unit: "/ 150g", image: "https://epigamiastore.com/cdn/shop/files/Ecomm_Images_1000x1000px_GY_85g_Strawberry-01_2048x.jpg?v=1745561588", rating: "4.8" },
  { name: "Mishti Doi Sweet Curd", category: "dairy", price: 50, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0zJc848RgGJZLRuQWx55M-bCCyBkoVP6TjQysjHx1-py6EtKK6y-JcoQ&s=10", rating: "4.9" },
  { name: "Hung Curd Labneh", category: "dairy", price: 80, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcyvPUHWLCDPXAFHeLX9u0wqFVwUkmo8GmxTfot7hisg&s=10", rating: "4.7" },
  { name: "Spiced Masala Buttermilk", category: "dairy", price: 20, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRy8NZ5mF_74KmoztqemtbwWODE9QzH50MIe8Nd9Nbyuw&s=10", rating: "4.8" },
  { name: "Mawa Fresh Khoya", category: "dairy", price: 160, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7v8WVDQWH7qIMkS8IG4tcXoR_1hgp2oQaonp7aBeSqA&s=10", rating: "4.9" },
  { name: "Malai Fresh Dairy", category: "dairy", price: 90, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRL7CfQQwejvU-1Dh3-GYXSw5DkhT5Jr5qwq-Ss3-OXLA&s=10", rating: "4.7" },
  { name: "Whipping Cream Bakery", category: "dairy", price: 140, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTTmMghFpeakmBE_R-CZAjyYvocWyyUh_BsPlejxc0oJoo3noLCpMMMb8&s=10", rating: "4.8" },
  { name: "Goat Cheese Premium", category: "dairy", price: 290, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf8opGTDgEMtRuiaKHamJYRhLGJg2GWfn6_3SNHCzvXA&s", rating: "4.7" },
  { name: "Feta Cheese Crumbles", category: "dairy", price: 270, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAxf15lE9ZCA-YkjcgexoXyqUBCjAHtjzeVjrVcURsrA&s=10", rating: "4.8" },
  { name: "Herbed Cottage Cheese", category: "dairy", price: 110, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTa1CnNl2NlR93P6JZjRetNfBbt2Ij139CSrWYRn9mELSznOaNayx77BQg&s=10 ", rating: "4.7" },

  /* ─────────────────────────────────────────────────────────────
     4. COLD DRINKS & BEVERAGES (42 items)
     ───────────────────────────────────────────────────────────── */
  { name: "Coca Cola", category: "drinks", price: 40, unit: "/ 600ml", image: "image/Coca-Cola.png", rating: "4.7" },
  { name: "Pepsi", category: "drinks", price: 40, unit: "/ 600ml", image: "image/pespsi.png", rating: "4.6" },
  { name: "Sprite", category: "drinks", price: 45, unit: "/ 600ml", image: "image/Sprite.png", rating: "4.7" },
  { name: "Limca", category: "drinks", price: 50, unit: "/ 600ml", image: "image/limca.png", rating: "4.6" },
  { name: "Fanta Orange", category: "drinks", price: 55, unit: "/ 600ml", image: "image/fanta.png", rating: "4.5" },
  { name: "Mountain Dew", category: "drinks", price: 50, unit: "/ 600ml", image: "image/mountain dew.png", rating: "4.7" },
  { name: "Maaza Mango", category: "drinks", price: 60, unit: "/ 1.2L", image: "image/mazzaa.png", rating: "4.8" },
  { name: "Sweet Lassi", category: "drinks", price: 25, unit: "/ 200ml", image: "image/lassi.png", rating: "4.9", offer: "REFRESHING" },
  { name: "Coconut Water", category: "drinks", price: 40, unit: "/ pc", image: "image/Coconut-water.png", rating: "4.8", offer: "100% NATURAL" },
  { name: "Aam Panna", category: "drinks", price: 35, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgbToWAHGjfVNsBduTPtkeKl2h5zIF5qJ0aGvBjfmRQkiy3ZoPuW9iMhs&s=10", rating: "4.8" },
  { name: "Jaljeera Cooler", category: "drinks", price: 30, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRap1v9Bp3pICGqJlo2mEoO0FZiHD59jxCx1MK3BL6JrWukEZU-TQ-l2PnI&s=10", rating: "4.7" },
  { name: "Spiced Buttermilk", category: "drinks", price: 20, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWnmTmgiAzkNKBriACfglT1WHaI5aaTVeecDrKLfJKNtqcZd1SdLTATiQH&s=10", rating: "4.8" },
  { name: "Orange Juice Fresh", category: "drinks", price: 60, oldPrice: 70, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzDkbWO3mXEDWHhMeQYD9wDrFpHhL6Z60w5afWUVoIlQ&s=10", rating: "4.7" },
  { name: "Organic Green Tea", category: "drinks", price: 80, unit: "/ box", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSztxotXMzyDINHw2Vn1eQvTp31tBUg7PBePxANc0zTsw&s=10", rating: "4.8" },
  { name: "Rose Milk", category: "drinks", price: 40, unit: "/ 200ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIvxL9kcwq3nS8ceWjvlO3SQZZnMPEf4EJhrT5lA1wz12tlLH0xvOKhf8S&s=10", rating: "4.8" },
  { name: "Thums Up Charged", category: "drinks", price: 40, unit: "/ 600ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrvotbUxvQ_KZ-lwtaRh46fgeLjjHSMwAul60XoEdGCA&s=10", rating: "4.7" },
  { name: "7UP Lemon Lime", category: "drinks", price: 40, unit: "/ 600ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuNg8_Q7XY6J4wt5_uak0c_T4JMUmuTu3cIFNNvi3wqA&s", rating: "4.6" },
  { name: "Mirinda Orange", category: "drinks", price: 40, unit: "/ 600ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTObUnG7mM9PTG3bkLFNWSEORmPgIV7VE7POc-myRk3D3cB7TwXqmWkPUE&s=10", rating: "4.6" },
  { name: "Red Bull Energy", category: "drinks", price: 125, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEHbTunV3BTGk2CFf6WaoWWYYPa1QyQQz8tSYKrmlXCA&s=10", rating: "4.8" },
  { name: "Monster Energy Drink", category: "drinks", price: 135, unit: "/ 350ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9rKOEFdY1eh0lbu-m2cz4zPoM4VmXhWVZ8Uu6iTp_YA&s", rating: "4.8" },
  { name: "Appy Fizz Sparkling", category: "drinks", price: 35, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGIlCBar-8f2sdeAzTbz-etUezc1KUtC-VNf9Qy5WdyQ&s=10", rating: "4.7" },
  { name: "Real Apple Juice", category: "drinks", price: 110, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxVdr-hYq46kTLimUXFeHXOt-irUftR7ICRcU-_U8BRFu-iM-PFb3EN_zQ&s=10", rating: "4.7" },
  { name: "Real Mixed Fruit Juice", category: "drinks", price: 115, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFeYVGZquFJ4GLFPw3ZsSOjcCLZlcHuRLIhcbK41Q1wRs9Z43CnGvBKpbX&s=10", rating: "4.8" },
  { name: "Real Cranberry Juice", category: "drinks", price: 140, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJNMw_KYZik8SfrO6I32ZDM7sRLK5ZdppDTEPfpJWarA&s=10", rating: "4.7" },
  { name: "Real Guava Juice", category: "drinks", price: 110, unit: "/ 1L", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuaDfgD6Qxp9QMDPJw10FSqqgOuBsGobNnQCcIznIOeQ&s=10", rating: "4.7" },
  { name: "Paper Boat Nimbu Pani", category: "drinks", price: 30, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHvfDwhZU-EngcX33jzhloMm6lk6ZTtP7SsTSEl12cKA&s=10", rating: "4.8" },
  { name: "Paper Boat Anardana", category: "drinks", price: 35, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcGhDk-VQTsGDvXCsuY8lV9SOwYxxjtxS6SBvO50w1YQ&s", rating: "4.7" },
  { name: "Paper Boat Thandai", category: "drinks", price: 45, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbi9JIEvcq0KOnx0GsTsdWaMCQT4indZ8tdVSEDy2MIg&s", rating: "4.9" },
  { name: "Cold Brew Hazelnut Coffee", category: "drinks", price: 95, unit: "/ 250ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS3TMjJsxeeydZi1-LVduUKjTWgajJnVGIGNqRhFyta8DJeLflOWuBQNg3T&s=10", rating: "4.9" },
  { name: "Cold Coffee Classic Can", category: "drinks", price: 60, unit: "/ 240ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsJ6fKOAKhRWQPiQvMOssBwfH4xG5Rq0ZJm3ULPWEzi6nINYUcnFf0WHY&s=10", rating: "4.8" },
  { name: "Iced Peach Tea", category: "drinks", price: 50, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu5Ws88-Oi6Ip9bEWh7RRmu0CXkf_XWW4mbDse55qUaw&s=10", rating: "4.7" },
  { name: "Iced Lemon Tea", category: "drinks", price: 50, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTYqmEoQDB_0PmBuV46izNiK4MW2cEw0NFTf2e0yk0glw&s=10", rating: "4.7" },
  { name: "Sparkling Club Soda", category: "drinks", price: 25, unit: "/ 750ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdudUn3i97tKYcmgyPI-6JhxR6bbIzeQIhx6bmI84Pew&s=10", rating: "4.6" },
  { name: "Premium Tonic Water", category: "drinks", price: 65, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwANT74n-ImQJGlIyr_9I_RZfD4hGZ0weRdJYGu60ShDrCbODcE1FdWvg&s=10", rating: "4.7" },
  { name: "Ginger Ale Fizzy", category: "drinks", price: 60, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPv2y5-8XRU9m674v2OGSiNCrwW7jaX1I7qAwi8_tcelOJ-7ic7EggE0k&s=10", rating: "4.8" },
  { name: "Masala Chai Instant Mix", category: "drinks", price: 150, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9ZQoD_P_3AgTAtaKml-Zg5RCjz7dMH5tsLXnS5VNGLQ&s=10", rating: "4.8" },
  { name: "Chamomile Herbal Tea", category: "drinks", price: 190, unit: "/ 20 bags", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSksjBUOq2mAeHtA0YPiX3poeM4B5j4NmaXLCQqIscPuE-0W4U6XLOZsvP6&s=10", rating: "4.9" },
  { name: "Jasmine Green Tea", category: "drinks", price: 210, unit: "/ 20 bags", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmbBvUB-1HzHlcazBchm2YuoR5Yg-tIMh_qipTX4ttiQ&s", rating: "4.8" },
  { name: "Kokum Sherbet Cooler", category: "drinks", price: 45, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQM43vNvu9rK7D1nXpHzG40FYHCkrbAOg_DQWkyBSu1_Q&s=10", rating: "4.7" },
  { name: "Sugarcane Fresh Juice", category: "drinks", price: 40, unit: "/ 300ml", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400", rating: "4.8" },
  { name: "Tender Coconut Pack", category: "drinks", price: 50, unit: "/ 200ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTeCgu4UAUZE2faST5wWmxNfq9rD1sN70-4W7pY6B1Pg&s=10", rating: "4.8" },
  { name: "Electrolyte Rehydration", category: "drinks", price: 35, unit: "/ 200ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwpOsNlj-lsWXKIeelasDU4OBzcQpDRDRS1tjvGobbF0WmRfClFoRK15k&s=10", rating: "4.7" },

  /* ─────────────────────────────────────────────────────────────
     5. SNACKS & MUNCHIES (42 items)
     ───────────────────────────────────────────────────────────── */
  { name: "Potato Chips Classic", category: "snack", price: 20, unit: "/ pack", image: "image/potato-chips.png", rating: "4.7" },
  { name: "Haldiram Bhujia Sev", category: "snack", price: 30, unit: "/ 200g", image: "https://www.bbassets.com/media/uploads/p/l/263126_3-haldirams-namkeen-bhujia-sev.jpg", rating: "4.8" },
  { name: "Khatta Meetha Namkeen", category: "snack", price: 40, unit: "/ 300g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRlI9BSDT2OVitp7BqDdIByjSzWWBrXMK3II1n84dGpAMEE0CqLnJeP4dQ&s=10", rating: "4.7" },
  { name: "Roasted Salted Peanuts", category: "snack", price: 35, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQA6EPE5WdrhhbBvi6zzPjcUvenQc72JxsqP1v1jEhW2Q&s", rating: "4.8" },
  { name: "Butter Popcorn", category: "snack", price: 25, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMl7AmUgrYQUVjfjC_WM1UoozDRTd1V8nrKwSzvqMT0Q&s=10", rating: "4.6" },
  { name: "Healthy Trail Mix", category: "snack", price: 90, oldPrice: 105, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScRs4rkrq2weCOdx60vOLa1DXtT5AO_j-Dmx9chjbjUQ&s=10", rating: "4.9", offer: "HEALTHY CHOICE" },
  { name: "Organic Rice Cakes", category: "snack", price: 50, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREy_JUAnEaz9caFZj45oSAw1PLmb0KjMd3fvh-yUa9bg&s=10", rating: "4.5" },
  { name: "Cream & Onion Chips", category: "snack", price: 20, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSN8nnCZM0GzTQKVDBZL_wDyZAGn6jtfrwJVnFoN6Nj2g&s", rating: "4.8" },
  { name: "Peri Peri Spiced Chips", category: "snack", price: 30, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1YXzYSB361W2GvGHOHVOXSakhToKc3CEXSR4eZ-vmCg&s=10", rating: "4.7" },
  { name: "Kurkure Masala Munch", category: "snack", price: 20, unit: "/ pack", image: "https://m.media-amazon.com/images/I/81Tu78PWNUL._AC_UF894,1000_QL80_.jpg", rating: "4.8" },
  { name: "Crispy Tortilla Chips", category: "snack", price: 35, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQB4lK5vbuMS1Ujv-6OAC_FtRUYO_1TgbdmH2ypfpVA2Q&s=10", rating: "4.7" },
  { name: "Doritos Nacho Cheese", category: "snack", price: 50, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsUE0xwXuqAbj12aU_cDSRP_dj6Eey_Z0aiHxmGfQBvA&s", rating: "4.8" },
  { name: "Spicy Salsa Dip Jar", category: "snack", price: 95, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8x9omzJlXNLoztfeB_XO9oCOKEcKMqsABuXG30SkGzw&s", rating: "4.7" },
  { name: "Roasted Salted Cashews", category: "snack", price: 240, oldPrice: 270, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwuqx8LJnOFhn0338wV-JuR6wduQhISxqn2HKkqFf8hQ&s", rating: "4.9" },
  { name: "Peri Peri Almonds", category: "snack", price: 230, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRV14jJiQzkt8Fn5f3mKfS59BZvFFm_hwsmfDiAXRXruQ&s=10", rating: "4.8" },
  { name: "Salted Pistachios", category: "snack", price: 260, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSryuV4g3_Yrj_yrqgYL6rj7qATakuAULEU_jY5iIh7Nw&s", rating: "4.9" },
  { name: "Walnut Kernels Premium", category: "snack", price: 290, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3jCC3xpXWyaSE0yYICu8nSAkwOTCKlMXoHOR3OKyPLg&s", rating: "4.8" },
  { name: "Sweet Kishmish Raisins", category: "snack", price: 90, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHS6grq6nRMjBr0UE3YypgYxNUlIVqsAGl_u05vFTRXg&s=10", rating: "4.7" },
  { name: "Dried Anjeer Figs", category: "snack", price: 320, unit: "/ 200g", image: "https://images.unsplash.com/photo-1536591375315-1b83681e6a2b?w=400", rating: "4.9" },
  { name: "Roasted Salted Makhana", category: "snack", price: 120, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsBeVE-J4G0AqCUDZojGGTXktGFf1YfsP3Eniw-YvxnsgC7-WmZI1-1-0&s=10", rating: "4.8", offer: "GUILT FREE" },
  { name: "Cheese & Herb Makhana", category: "snack", price: 135, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZ7eYkqNxf5RGtCZKmDgIh1xm_xsolq-hdFt1h8Tqs-wXU73w5gkGVPVaz&s=10", rating: "4.8" },
  { name: "Crispy Banana Chips", category: "snack", price: 50, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0HFKbUCCJ4pBsg_dc_KrWv3xxnKa7W8sQ71t-3EOHD47yJTAoGlme0Fps&s=10", rating: "4.9" },
  { name: "Tapioca Crunchy Chips", category: "snack", price: 45, unit: "/ 150g", image: "https://m.media-amazon.com/images/I/31sY8v2ywmL._AC_UF894,1000_QL80_.jpg", rating: "4.6" },
  { name: "Salted Fried Moong Dal", category: "snack", price: 30, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTH1p0cKbAfaCJEzwh5HP3oKdVT5DPA0EDIEQeoj4xGyledgp8RBr0fIfE&s=10", rating: "4.7" },
  { name: "Chana Jor Garam", category: "snack", price: 35, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_M6TU-Di9KbQqcXE3W5wqTmO6nki0tmzF63kQJ3LDnA&s=10", rating: "4.7" },
  { name: "Flat Sev Puri Papdi", category: "snack", price: 40, unit: "/ 200g", image: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhBcG4nGuuto6fku1lgmH_uMkHgLwc3ADHPdLm8xuyc6Tr0NF1T8wc8yVoejoWTQGKRybxsZM7rLeZkCyWvyHTxkYp2Dye535ZMC22mEEWBAyL2bqMTnTIVds8Use58Yy5vGtxcBfc3VvJK/s1600/Papdipuri1.JPG", rating: "4.6" },
  { name: "Pani Puri Ready Shells", category: "snack", price: 50, unit: "/ 50 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnFa_DScwgLJlaX122zdHeAbn2vsVr4rd_omUGY1NHVw&s", rating: "4.8" },
  { name: "Masala Wheat Khakhra", category: "snack", price: 60, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRryaq366-ZIBzL8yr6ghCTQEsjNbGvxboEpy6LsugoRQ&s=10", rating: "4.7" },
  { name: "Multigrain Digestive Biscuits", category: "snack", price: 75, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKd7FqswyAJysWCGXVWNEFu5RAfmfQ5YjsQro8S-lf6Q&s=10", rating: "4.7" },
  { name: "Chocolate Cream Cookies", category: "snack", price: 35, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRA5nr_vYb21QHPnJkIurUNku61OamdvZJQAnJ9gxUllw&s=10", rating: "4.8" },
  { name: "Bourbon Chocolate Biscuit", category: "snack", price: 30, unit: "/ pack", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlHc3Q0EI8TmGBHN0Ug6miArosaqQqpxcyfRhC1U4MOg&s=10", rating: "4.8" },
  { name: "Bakery Butter Cookies", category: "snack", price: 85, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNgLlkJHadvcnkxr1sGfJQdPg1yBDP_EAvfQ3i1fwtwQ&s=10", rating: "4.9" },
  { name: "Crispy Tea Rusk Toast", category: "snack", price: 40, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-BcW79rDd01cSTSYLr_NPZpTDWLLGc3NZJjIk1MPlhQ&s", rating: "4.7" },
  { name: "Choco Almond Protein Bar", category: "snack", price: 80, unit: "/ 50g", image: "https://m.media-amazon.com/images/I/51RsSDHy0eL.jpg", rating: "4.8", offer: "POWER SNACK" },
  { name: "Oats & Honey Granola Bar", category: "snack", price: 45, unit: "/ pc", image: "https://www.bettycrocker.com/_next/image?url=https%3A%2F%2Fmojo.generalmills.com%2Fapi%2Fpublic%2Fcontent%2FEgkmGLAI00655DwaxLzrPw_gmi_hi_res_jpeg.jpeg%3Fv%3D86c9c283%26t%3D4c5a749111ad462d9f0355ce09ad5134&w=3840&q=75", rating: "4.7" },
  { name: "Crunchy Peanut Butter", category: "snack", price: 160, unit: "/ 350g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSn05Xb_XD7fUyToXI2R-o9T2EKqwqpESM7Kc8w72kp0Q&s", rating: "4.9" },
  { name: "70% Dark Chocolate Bar", category: "snack", price: 120, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkTcJsR3qRxMdh9-_2Veiygl4C_EsdGgpPc5CrRJJgh8TywMBxiLZjrxDz&s=10", rating: "4.9" },
  { name: "Creamy Milk Chocolate", category: "snack", price: 60, unit: "/ 80g", image: "https://m.media-amazon.com/images/I/61el2TObRYL.jpg", rating: "4.8" },
  { name: "Vanilla Wafer Rolls", category: "snack", price: 70, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdnOD83WN8_xfrphu8drx0huGBt5t3OWM9CrUY6-BTHOR8c8umA8t1oFuz&s=10", rating: "4.7" },
  { name: "Crunchy Cheese Balls", category: "snack", price: 40, unit: "/ 100g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHRI0n8Oi5HLym4gk0H3XYrNzkbk5BypgUDuMnrlp6wA&s=10", rating: "4.6" },
  { name: "Salted Pretzel Sticks", category: "snack", price: 65, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeyeaQ4cD3nGrrhlefSSF9m8-bk0Ccj6t0Y7ur0VcLv-4gp6v7TWQ0ux0&s=10", rating: "4.6" },
  { name: "Crispy Soya Sticks", category: "snack", price: 35, unit: "/ 150g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmRlDJqi6jVKSWhYee8dGYdbcdvujxDrDGIjbEjlDeRg&s", rating: "4.7" },

  /* ─────────────────────────────────────────────────────────────
     6. DESSERTS & SWEETS (42 items)
     ───────────────────────────────────────────────────────────── */
  { name: "Yogurt Natural", category: "dessert", price: 30, unit: "/ 150g", image: "image/yogurt.png", rating: "4.7" },
  { name: "Mango Yogurt", category: "dessert", price: 40, unit: "/ 150g", image: "image/mango-yogurt.png", rating: "4.8" },
  { name: "Chocolate Ice Cream", category: "dessert", price: 60, oldPrice: 75, unit: "/ 500ml", image: "image/ice cream- chocolate.png", rating: "4.8", offer: "FAMILY TUB" },
  { name: "Soft Chocolate Ice Cream", category: "dessert", price: 40, unit: "/ 100ml", image: "image/Chocolate-Soft.png", rating: "4.7" },
  { name: "Ice Cream Dessert Sundae", category: "dessert", price: 100, unit: "/ 200ml", image: "image/IceCream-Dessert.png", rating: "4.9" },
  { name: "Cone Ice Cream", category: "dessert", price: 30, unit: "/ pc", image: "image/coneicecream.png", rating: "4.6" },
  { name: "Gulab Jamun", category: "dessert", price: 60, unit: "/ 6 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLABuhWCGpAlL4ueoPaFVdYf8PGMasds2zNlsc7s_Qkw&s=10", rating: "4.9", offer: "SWEET FAV" },
  { name: "Rasgulla Soft White", category: "dessert", price: 70, unit: "/ 6 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxflOi9yRHe4B4rCSFnz_uThq-VnITHmket6itxbD0WlC01R5_q7Q9CU-H&s=10", rating: "4.8" },
  { name: "Gajar Ka Halwa", category: "dessert", price: 80, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScoAYGkvrZBEec2LQROcppmuzlhMuzUcgvHPNJE1OpAQ&s=10", rating: "4.9" },
  { name: "Rice Kheer Pudding", category: "dessert", price: 55, unit: "/ cup", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1RXQ_ij7K2YNYlS37qjBdPV1KRTPRATv3Fy3oPXXeEA&s=10", rating: "4.8" },
  { name: "Mango Kulfi Stick", category: "dessert", price: 50, oldPrice: 65, unit: "/ 2 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFlQRzAV7JZVcVzS7tvR0zgEY9DHQpCvX3YinqCitIdOQ4B0VqMYLTHeE&s=10", rating: "4.9", offer: "20% OFF" },
  { name: "Fudge Brownie Slice", category: "dessert", price: 45, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpYhovpoKx_JWR3dJWbCkr6UfTfWhhTAsw6C2YNz7gtg&s=10", rating: "4.8" },
  { name: "Rasmalai Saffron Cream", category: "dessert", price: 120, oldPrice: 140, unit: "/ 4 pcs", image: "https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,h_960,w_960//InstamartAssets/Receipes/kesar_rasmalai.webp", rating: "4.9" },
  { name: "Kaju Katli Diamond", category: "dessert", price: 250, unit: "/ 250g", image: "https://tiimg.tistatic.com/fp/1/007/812/diamond-shaped-sweet-and-tasty-sweet-kaju-katli-for-dessert--454.jpg", rating: "4.9", offer: "ROYAL SWEET" },
  { name: "Motichoor Ladoo", category: "dessert", price: 110, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHOTaI2ft1e7CdaCQr1f2NnzAoUgypNDjjDVVzabCdHJap_XPTFpwpam4&s=10", rating: "4.8" },
  { name: "Pure Ghee Besan Ladoo", category: "dessert", price: 120, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmeiIubXwoYDU2cgn9O1e-6-EzR8VXh-U1AiVxXa1--w&s=10", rating: "4.8" },
  { name: "Flaky Soan Papdi", category: "dessert", price: 90, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwdGT6Fgfek-krDug2Tn9RkmwOTKviGXyCmwyEXgK9jA&s=10", rating: "4.7" },
  { name: "Cham Cham Bengali Sweet", category: "dessert", price: 85, unit: "/ 4 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4dNw0mVFSx4FVV1ez6PeC2t_A1g8sD4URwSkZLPsR8NX04CTI_OM8EDya&s=10", rating: "4.7" },
  { name: "Jumbo Rajbhog Rasgulla", category: "dessert", price: 95, unit: "/ 4 pcs", image: "https://ggmsweets.com/wp-content/uploads/2024/04/rasgulla-recipe.webp", rating: "4.8" },
  { name: "Mathura Peda Sweet", category: "dessert", price: 130, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6yZ6TBGom-ZVxZVsjyUb6GdkSfPZ8nzt6ZO9PXi749A&s=10", rating: "4.8" },
  { name: "Rich Milk Cake", category: "dessert", price: 150, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU9ldQKTOlqxkiX3uEm2ok3Iu-OV213q7lZ-TUTpqr4g&s", rating: "4.8" },
  { name: "Soft Kalakand Sweet", category: "dessert", price: 160, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDHwMzkhTP1gMD34UKiLlFdJUcnBoCqbsRXh6F8KIYrQTB9a8xFtP7ospx&s=10", rating: "4.9" },
  { name: "Bengali Sandesh Sweet", category: "dessert", price: 110, unit: "/ 6 pcs", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe43wUKw7w5qYLEDIpFhVWpseNcvQxo0iLPhqU7qbBG9DmjuS_0rPr9N8&s=10", rating: "4.8" },
  { name: "Amrakhand Mango Shrikhand", category: "dessert", price: 70, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIhbnMbs4X0BZVOrX5uwz4ipliBj9MbYfEusAv7yXgGg&s=10", rating: "4.9" },
  { name: "Elaichi Shrikhand", category: "dessert", price: 65, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRm-1aMeQC77fmjKZssUAPBAg4pn2t_8S19iQYoex4mfYD0gMHWfNg9754&s=10", rating: "4.8" },
  { name: "Creamy Rabri Cup", category: "dessert", price: 140, unit: "/ 200g", image: "https://cdn1.foodviva.com/static-content/food-images/dessert-recipes/rabri-recipe/rabri-recipe.jpg", rating: "4.9" },
  { name: "Crispy Saffron Jalebi", category: "dessert", price: 60, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlN9gYDbFMC7Pt4rrjYF6W4CZv44GYoFxqm8mYt4KElw&s", rating: "4.9" },
  { name: "Royal Imarti Sweet", category: "dessert", price: 70, unit: "/ 250g", image: "https://yochaakhosa.com/cdn/shop/files/DSC_7910.jpgedit_66b38341-81bb-4048-b5e2-f499865a6ae8.jpg?v=1759254480", rating: "4.8" },
  { name: "Melt In Mouth Mysore Pak", category: "dessert", price: 140, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSi_ngNNR3lgVwy41q_Q6vzIbZkoZXF8XEoVBV1a9p1tACNOHC7jT6M2uvy&s=10", rating: "4.9" },
  { name: "Strawberry Ice Cream Tub", category: "dessert", price: 60, unit: "/ 500ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoYo-IE_tcysszcGkA1uOWMBZtgwVqpidSx95VGXeb3RlSodyaSfOMGbO3&s=10", rating: "4.7" },
  { name: "Butterscotch Ice Cream", category: "dessert", price: 65, unit: "/ 500ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpTqH8E2vogBnQ1vQL7zM04HVCz1uQnTdda1H8BvZ_J-Tje22ksPxLwRgn&s=10", rating: "4.8" },
  { name: "Cassatta Ice Cream Slice", category: "dessert", price: 75, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSG4PgELHVvZ085wgTC22DIoJfmcV8Fqp1FaAbstZEuog&s=10", rating: "4.7" },
  { name: "Molten Choco Lava Cake", category: "dessert", price: 85, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0F_XgwmIUG9FLnL7QhEqUPQ0cjBmQt2uUQaP2p6pOeQ&s=10", rating: "4.9" },
  { name: "Tiramisu Italian Cup", category: "dessert", price: 150, unit: "/ cup", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTB4dJd4Fr3aA15g70peeVMxOAY3zhaBuif6PHY8k4J8orPj_RGn2LVdXk&s=10", rating: "4.9" },
  { name: "New York Cheesecake Slice", category: "dessert", price: 180, unit: "/ pc", image: "https://www.allrecipes.com/thmb/R4reoZMOwUpDh9SJnc5xgRYH4No=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/221142-new-york-style-cheesecake-VAT-Beauty-2x1-4d4d4be1f12b4473ae748387fff54290.jpg", rating: "4.9" },
  { name: "Blueberry Cheesecake Slice", category: "dessert", price: 190, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpjpHr994HXvMvt5aN9aGJM0NEL3cENiEQAAiTraRxMwotM9aQ1iVM_f0&s=10", rating: "4.9" },
  { name: "Baked Apple Pie Slice", category: "dessert", price: 95, unit: "/ pc", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnXT73VukuIP5OipdKV1XkD4k3hjnNWJRw8Oofi0L6Tu_38HDZwIUgQhc&s=10", rating: "4.7" },
  { name: "Caramel Custard Pudding", category: "dessert", price: 55, unit: "/ cup", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkNpj31w1uyb8_rwJFHmOb2k75-cvGYwOAAZdMEbzrTI5ROluomdra_8mN&s=10", rating: "4.8" },
  { name: "Dark Chocolate Mousse", category: "dessert", price: 70, unit: "/ cup", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnTf00FFwfQkQToM5-tahRkJYd84IMiuYJbAaV7D35VCgBGtRLZG5murdY&s=10", rating: "4.8" },
  { name: "Fresh Coconut Barfi", category: "dessert", price: 100, unit: "/ 250g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPA6K0OBHhQJLniQul0Ic_STL4yIewxPRtYsr5o8da7A&s=10", rating: "4.8" },
  { name: "Rich Almond Badam Halwa", category: "dessert", price: 180, unit: "/ 200g", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQQdQkszz6ecUG35K0BJw1DNySRB9YTECy_5xWGZ-kkw&s=10", rating: "4.9" },
  { name: "Royal Falooda Glass", category: "dessert", price: 90, unit: "/ 300ml", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkk6NMvGpJSmnCjKWy7QIgmfPG8Z4yM8RqQ68cb9tX5ZwMQoJncP7pZ7sP&s=10", rating: "4.9" },
];

/* ─────────────────────────────────────────────────────────────
   CART STATE & LOCAL STORAGE
   ───────────────────────────────────────────────────────────── */
const CART_STORAGE_KEY = "freshmartCart";
let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
let activeCategory = "all";
let searchTerm = "";
let displayLimit = 24; // Initial items to display per view for speed

const productContainer = document.getElementById("product-container");
const searchInput = document.getElementById("searchInput");
const suggestions = document.getElementById("suggestions");
const sortProducts = document.getElementById("sortProducts");

const KNOWN_IMAGE_ASSETS = new Set([
  "image/aam-panna-cooler.png",
  "image/aloo-matar.png",
  "image/Apricot.png",
  "image/Arbi Colocasia.png",
  "image/asparagus.png",
  "image/avocado-toast.png",
  "image/Avocado.png",
  "image/baby-corn.png",
  "image/badam-milk.png",
  "image/banana.png",
  "image/beetroot-detox-salad.png",
  "image/beetroot.png",
  "image/bitter-gourd.png",
  "image/Blackberries.png",
  "image/Blueberries.png",
  "image/bok-choy.png",
  "image/bottle-gourd.png",
  "image/Breadfruit.png",
  "image/Broccoli.png",
  "image/brownie-sundae.png",
  "image/butter.png",
  "image/cabbage.png",
  "image/Carrot.png",
  "image/Cauliflower.png",
  "image/celery.png",
  "image/cheese.png",
  "image/Cherries.png",
  "image/choco-lava-cake.png",
  "image/Chocolate-Soft.png",
  "image/Coca-Cola.png",
  "image/coconut-barfi.png",
  "image/Coconut-water.png",
  "image/coleslaw-salad.png",
  "image/coneicecream.png",
  "image/coriander-leaves.png",
  "image/corn-cheese-toast.png",
  "image/corn-pepper-salad.png",
  "image/Cranberry.png",
  "image/cucumber-cooler.png",
  "image/cucumber.png",
  "image/curry-leaves.png",
  "image/Custard_Apple.png",
  "image/dragon-smoothie-bowl.png",
  "image/dragon.png",
  "image/drumstick.png",
  "image/eggplant.png",
  "image/fanta.png",
  "image/Fresh Fig Anjeer.png",
  "image/Fresh Kiwi.png",
  "image/Fresh Whole Coconut.png",
  "image/fresh-eggs.png",
  "image/fresh-milk.png",
  "image/freshmart-logo.svg",
  "image/gajar-halwa.png",
  "image/garlic.png",
  "image/ginger.png",
  "image/Grapefruit.png",
  "image/grapes.png",
  "image/greek-yogurt-bowl.png",
  "image/Green Bell Pepper.png",
  "image/Green Peas.png",
  "image/green-chillies.png",
  "image/green-tea.png",
  "image/Green_Apple.png",
  "image/Guava.png",
  "image/Gulab-Jamun.png",
  "image/Healthy-Chocobar.png",
  "image/ice cream- chocolate.png",
  "image/IceCream-Dessert.png",
  "image/Jackfruit.png",
  "image/jaljeera-mocktail.png",
  "image/jeera-aloo.png",
  "image/kiwi-mojito.png",
  "image/lady-finger.png",
  "image/lassi.png",
  "image/Lemon.png",
  "image/limca.png",
  "image/Lychee.png",
  "image/mango-lassi.png",
  "image/mango-yogurt.png",
  "image/mango.png",
  "image/Mangosteen.png",
  "image/masala-chaas.png",
  "image/mazzaa.png",
  "image/mint-leaves.png",
  "image/Mosambi Sweet Lime.png",
  "image/mountain dew.png",
  "image/Mulberry.png",
  "image/mushroom-pasta.png",
  "image/mushroom.png",
  "image/Muskmelon.png",
  "image/oats-parfait.png",
  "image/onion.png",
  "image/Orange.png",
  "image/Palak-paneer.png",
  "image/paneer-tikka-skewers.png",
  "image/paneer.png",
  "image/papaya.png",
  "image/Passion Fruit.png",
  "image/Peach.png",
  "image/Pear.png",
  "image/Persimmon.png",
  "image/pespsi.png",
  "image/Pineapple.png",
  "image/Plum.png",
  "image/Pomegranate.png",
  "image/Portobello Mushroom.png",
  "image/potato-chips.png",
  "image/potato.png",
  "image/pumpkin.png",
  "image/radish.png",
  "image/Rambutan.png",
  "image/rasgulla-delight.png",
  "image/rasmalai-cream.png",
  "image/Raspberries.png",
  "image/RedBellPepper.png",
  "image/rice-kheer.png",
  "image/ridge-gourd.png",
  "image/rose-falooda.png",
  "image/Sapota Chiku.png",
  "image/shahi-paneer.png",
  "image/snake-gourd.png",
  "image/spinach.png",
  "image/spring-onion.png",
  "image/Sprite.png",
  "image/Star Fruit.png",
  "image/strawberry-shake.png",
  "image/Strawberry.png",
  "image/Sweet Corn.png",
  "image/sweet-potato.png",
  "image/Swiss Chard.png",
  "image/tomato-basil-soup.png",
  "image/tomato.png",
  "image/turnip.png",
  "image/user.png",
  "image/veg-pakora.png",
  "image/Watermelon-Cooler.png",
  "image/watermelon.png",
  "image/Wood Apple.png",
  "image/YellowBellPepper.PNG",
  "image/yogurt.png",
  "image/zoodle-pasta.png",
  "image/zucchini.png"
]);

function normalizeImagePath(imagePath) {
  return String(imagePath || "")
    .split("?")[0]
    .split("#")[0]
    .replace(/^\.\/+/, "");
}

function normalizeImageKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function getImageStem(imagePath) {
  const fileName = normalizeImagePath(imagePath).split("/").pop() || "";
  return fileName.replace(/\.[^.]+$/, "");
}

function hasFileExtension(imagePath) {
  return /\.[^.]+$/.test(normalizeImagePath(imagePath).split("/").pop() || "");
}

const KNOWN_IMAGE_ASSET_LOOKUP = (() => {
  const lookup = new Map();

  for (const asset of KNOWN_IMAGE_ASSETS) {
    const key = normalizeImageKey(getImageStem(asset));
    const current = lookup.get(key);

    if (!current || (hasFileExtension(asset) && !hasFileExtension(current))) {
      lookup.set(key, asset);
    }
  }

  return lookup;
})();


const PRODUCT_KEYWORD_IMAGE_MAP = [
  { test: /egg|anda/i, file: "image/fresh-eggs.png" },
  { test: /badam.*milk|almond.*milk/i, file: "image/badam-milk.png" },
  { test: /milk|doodh/i, file: "image/fresh-milk.png" },
  { test: /paneer|cottage.*cheese|tofu/i, file: "image/paneer.png" },
  { test: /butter|makhan|ghee/i, file: "image/butter.png" },
  { test: /cheese/i, file: "image/cheese.png" },
  { test: /curd|dahi|yogurt/i, file: "image/yogurt.png" },
  { test: /lassi/i, file: "image/mango-lassi.png" },
  { test: /chaas|buttermilk/i, file: "image/masala-chaas.png" },
  { test: /spinach|palak|saag/i, file: "image/spinach.png" },
  { test: /tomato|tamatar/i, file: "image/tomato.png" },
  { test: /sweet.*potato|shakarkand/i, file: "image/sweet-potato.png" },
  { test: /potato.*chip|chips|wafer/i, file: "image/potato-chips.png" },
  { test: /potato|aloo/i, file: "image/potato.png" },
  { test: /spring.*onion/i, file: "image/spring-onion.png" },
  { test: /onion|pyaz/i, file: "image/onion.png" },
  { test: /garlic|lahsun/i, file: "image/garlic.png" },
  { test: /ginger|adrak/i, file: "image/ginger.png" },
  { test: /carrot|gajar/i, file: "image/Carrot.png" },
  { test: /broccoli/i, file: "image/Broccoli.png" },
  { test: /cauliflower|gobi/i, file: "image/Cauliflower.png" },
  { test: /cabbage|patta/i, file: "image/cabbage.png" },
  { test: /cucumber|kheera/i, file: "image/cucumber.png" },
  { test: /yellow.*bell.*pepper|yellow.*capsicum/i, file: "image/YellowBellPepper.PNG" },
  { test: /red.*bell.*pepper|red.*capsicum/i, file: "image/RedBellPepper.png" },
  { test: /capsicum|bell.*pepper|shimla/i, file: "image/Green Bell Pepper.png" },
  { test: /chilli|mirchi/i, file: "image/green-chillies.png" },
  { test: /coriander|dhaniya/i, file: "image/coriander-leaves.png" },
  { test: /mint|pudina/i, file: "image/mint-leaves.png" },
  { test: /curry.*leaf|kadi.*patta/i, file: "image/curry-leaves.png" },
  { test: /baby.*corn/i, file: "image/baby-corn.png" },
  { test: /corn|bhutta|maize/i, file: "image/Sweet Corn.png" },
  { test: /peas|matar/i, file: "image/Green Peas.png" },
  { test: /lady.*finger|okra|bhindi/i, file: "image/lady-finger.png" },
  { test: /eggplant|brinjal|baingan/i, file: "image/eggplant.png" },
  { test: /mushroom/i, file: "image/mushroom.png" },
  { test: /bottle.*gourd|lauki|doodhi/i, file: "image/bottle-gourd.png" },
  { test: /bitter.*gourd|karela/i, file: "image/bitter-gourd.png" },
  { test: /ridge.*gourd|turai/i, file: "image/ridge-gourd.png" },
  { test: /snake.*gourd|chichinda/i, file: "image/snake-gourd.png" },
  { test: /pumpkin|kaddu/i, file: "image/pumpkin.png" },
  { test: /radish|mooli/i, file: "image/radish.png" },
  { test: /beetroot|chukandar/i, file: "image/beetroot.png" },
  { test: /drumstick|moringa/i, file: "image/drumstick.png" },
  { test: /arbi|colocasia|taro/i, file: "image/Arbi Colocasia.png" },
  { test: /asparagus/i, file: "image/asparagus.png" },
  { test: /bok.*choy/i, file: "image/bok-choy.png" },
  { test: /celery/i, file: "image/celery.png" },
  { test: /turnip|shalgam/i, file: "image/turnip.png" },
  { test: /swiss.*chard/i, file: "image/Swiss Chard.png" },
  { test: /zucchini/i, file: "image/zucchini.png" },
  { test: /breadfruit/i, file: "image/Breadfruit.png" },
  { test: /green.*apple|granny.*smith/i, file: "image/Green_Apple.png" },
  { test: /apple|seb/i, file: "image/Green_Apple.png" },
  { test: /mango|aam|alphonso/i, file: "image/mango.png" },
  { test: /banana|kela/i, file: "image/banana.png" },
  { test: /sweet.*lime|mosambi/i, file: "image/Mosambi Sweet Lime.png" },
  { test: /orange|santra/i, file: "image/Orange.png" },
  { test: /pomegranate|anar/i, file: "image/Pomegranate.png" },
  { test: /watermelon|tarbooz/i, file: "image/watermelon.png" },
  { test: /muskmelon|kharbooja|cantaloupe/i, file: "image/Muskmelon.png" },
  { test: /strawberry/i, file: "image/Strawberry.png" },
  { test: /blueberry|blueberries/i, file: "image/Blueberries.png" },
  { test: /blackberry|blackberries/i, file: "image/Blackberries.png" },
  { test: /raspberry|raspberries/i, file: "image/Raspberries.png" },
  { test: /cranberry/i, file: "image/Cranberry.png" },
  { test: /cherry|cherries/i, file: "image/Cherries.png" },
  { test: /kiwi/i, file: "image/Fresh Kiwi.png" },
  { test: /pineapple|ananas/i, file: "image/Pineapple.png" },
  { test: /grape|angoor/i, file: "image/grapes.png" },
  { test: /grapefruit/i, file: "image/Grapefruit.png" },
  { test: /guava|amrood/i, file: "image/Guava.png" },
  { test: /papaya|papita/i, file: "image/papaya.png" },
  { test: /avocado|butterfruit/i, file: "image/Avocado.png" },
  { test: /dragon/i, file: "image/dragon.png" },
  { test: /fig|anjeer/i, file: "image/Fresh Fig Anjeer.png" },
  { test: /coconut.*water/i, file: "image/Coconut-water.png" },
  { test: /coconut|nariyal/i, file: "image/Fresh Whole Coconut.png" },
  { test: /lemon|nimbu/i, file: "image/Lemon.png" },
  { test: /lychee|litchi/i, file: "image/Lychee.png" },
  { test: /apricot|khubani/i, file: "image/Apricot.png" },
  { test: /jackfruit|kathal/i, file: "image/Jackfruit.png" },
  { test: /mangosteen/i, file: "image/Mangosteen.png" },
  { test: /mulberry/i, file: "image/Mulberry.png" },
  { test: /passion.*fruit/i, file: "image/Passion Fruit.png" },
  { test: /peach/i, file: "image/Peach.png" },
  { test: /pear|nashpati/i, file: "image/Pear.png" },
  { test: /persimmon/i, file: "image/Persimmon.png" },
  { test: /plum/i, file: "image/Plum.png" },
  { test: /rambutan/i, file: "image/Rambutan.png" },
  { test: /sapota|chiku/i, file: "image/Sapota Chiku.png" },
  { test: /star.*fruit/i, file: "image/Star Fruit.png" },
  { test: /coca.*cola|coke/i, file: "image/Coca-Cola.png" },
  { test: /pepsi/i, file: "image/pespsi.png" },
  { test: /sprite|7up/i, file: "image/Sprite.png" },
  { test: /limca/i, file: "image/limca.png" },
  { test: /fanta|mirinda/i, file: "image/fanta.png" },
  { test: /mountain.*dew|energy.*drink|dew/i, file: "image/mountain dew.png" },
  { test: /maaza|frooti/i, file: "image/mazzaa.png" },
  { test: /aam.*panna/i, file: "image/aam-panna-cooler.png" },
  { test: /jaljeera/i, file: "image/jaljeera-mocktail.png" },
  { test: /green.*tea|tea|chai/i, file: "image/green-tea.png" },
  { test: /cooler|juice|drink/i, file: "image/Watermelon-Cooler.png" },
  { test: /ice.*cream|icecream/i, file: "image/IceCream-Dessert.png" },
  { test: /chocolate|choco/i, file: "image/Chocolate-Soft.png" },
  { test: /brownie|cake/i, file: "image/brownie-sundae.png" },
  { test: /gulab.*jamun/i, file: "image/Gulab-Jamun.png" },
  { test: /rasgulla/i, file: "image/rasgulla-delight.png" },
  { test: /rasmalai/i, file: "image/rasmalai-cream.png" },
  { test: /halwa/i, file: "image/gajar-halwa.png" },
  { test: /kheer/i, file: "image/rice-kheer.png" },
  { test: /falooda/i, file: "image/rose-falooda.png" },
  { test: /barfi/i, file: "image/coconut-barfi.png" },
  { test: /toast|bread/i, file: "image/corn-cheese-toast.png" },
  { test: /pakora|fritter|snack/i, file: "image/veg-pakora.png" }
];

function resolveLocalImage(product) {
  if (!product) return null;

  const exactPath = normalizeImagePath(product.image);
  if (KNOWN_IMAGE_ASSETS.has(exactPath)) return exactPath;

  const exactKey = normalizeImageKey(getImageStem(exactPath));
  if (KNOWN_IMAGE_ASSET_LOOKUP.has(exactKey)) {
    return KNOWN_IMAGE_ASSET_LOOKUP.get(exactKey);
  }

  const nameKey = normalizeImageKey(product.name);
  if (KNOWN_IMAGE_ASSET_LOOKUP.has(nameKey)) {
    return KNOWN_IMAGE_ASSET_LOOKUP.get(nameKey);
  }

  // Keyword-based precision matching
  const pName = String(product.name || "");
  for (const rule of PRODUCT_KEYWORD_IMAGE_MAP) {
    if (rule.test.test(pName)) {
      return rule.file;
    }
  }

  // Category fallback
  const catDefaults = {
    dairy: "image/fresh-milk.png",
    fruit: "image/mango.png",
    vegetable: "image/spinach.png",
    drinks: "image/Coca-Cola.png",
    snack: "image/potato-chips.png",
    dessert: "image/IceCream-Dessert.png"
  };
  const cat = String(product.category || "").toLowerCase();
  return catDefaults[cat] || "image/spinach.png";
}

function hasLocalImage(imagePath) {
  const normalizedPath = normalizeImagePath(imagePath);
  if (KNOWN_IMAGE_ASSETS.has(normalizedPath)) return true;
  return KNOWN_IMAGE_ASSET_LOOKUP.has(normalizeImageKey(getImageStem(normalizedPath)));
}

function buildFallbackImageUrl(query, width = 400, height = 400) {
  const q = String(query || "").toLowerCase();
  if (q.includes("milk")) return "image/fresh-milk.png";
  if (q.includes("egg")) return "image/fresh-eggs.png";
  if (q.includes("potato")) return "image/potato.png";
  if (q.includes("tomato")) return "image/tomato.png";
  if (q.includes("paneer")) return "image/paneer.png";
  if (q.includes("apple")) return "image/Green_Apple.png";
  if (q.includes("banana")) return "image/banana.png";
  if (q.includes("mango")) return "image/mango.png";
  return "image/spinach.png";
}

function productPhotoQuery(product) {
  const name = product.name.toLowerCase();
  const category = product.category.toLowerCase();

  if (name.includes("broccoli")) return "broccoli";
  if (name.includes("bell pepper")) return "bell pepper";
  if (name.includes("cauliflower")) return "cauliflower";
  if (name.includes("sweet corn")) return "sweet corn";
  if (name.includes("peas")) return "green peas";
  if (name.includes("lady finger")) return "okra";
  if (name.includes("bitter gourd")) return "bitter gourd";
  if (name.includes("radish")) return "radish";
  if (name.includes("drumstick")) return "drumstick vegetable";
  if (name.includes("mushroom")) return "mushrooms";
  if (name.includes("sweet potato")) return "sweet potato";
  if (name.includes("eggplant")) return "eggplant";
  if (name.includes("bottle gourd")) return "bottle gourd";
  if (name.includes("ridge gourd")) return "ridge gourd";
  if (name.includes("snake gourd")) return "snake gourd";
  if (name.includes("pumpkin")) return "pumpkin";
  if (name.includes("cucumber")) return "cucumber";
  if (name.includes("ginger")) return "ginger root";
  if (name.includes("chillies")) return "green chili";
  if (name.includes("coriander")) return "coriander leaves";
  if (name.includes("mint")) return "mint leaves";
  if (name.includes("curry leaves")) return "curry leaves";
  if (name.includes("spring onion")) return "spring onion";
  if (name.includes("baby corn")) return "baby corn";
  if (name.includes("asparagus")) return "asparagus";
  if (name.includes("celery")) return "celery";
  if (name.includes("bok choy")) return "bok choy";
  if (name.includes("turnip")) return "turnip";
  if (name.includes("arbi")) return "taro root";

  if (name.includes("avocado")) return "avocado";
  if (name.includes("watermelon")) return "watermelon";
  if (name.includes("pomegranate")) return "pomegranate";
  if (name.includes("pineapple")) return "pineapple";
  if (name.includes("strawberry")) return "strawberry";
  if (name.includes("lemon")) return "lemon";
  if (name.includes("orange")) return "orange";
  if (name.includes("kiwi")) return "kiwi";
  if (name.includes("apple")) return "apple";
  if (name.includes("pear")) return "pear";
  if (name.includes("plum")) return "plum";
  if (name.includes("peach")) return "peach";
  if (name.includes("blueberry")) return "blueberries";
  if (name.includes("blackberry")) return "blackberries";
  if (name.includes("raspberry")) return "raspberries";
  if (name.includes("muskmelon")) return "melon";
  if (name.includes("lychee")) return "lychee";
  if (name.includes("fig")) return "figs";
  if (name.includes("apricot")) return "apricot";
  if (name.includes("passion fruit")) return "passion fruit";
  if (name.includes("rambutan")) return "rambutan";
  if (name.includes("mangosteen")) return "mangosteen";
  if (name.includes("star fruit")) return "star fruit";
  if (name.includes("grapefruit")) return "grapefruit";
  if (name.includes("cherries")) return "cherries";
  if (name.includes("jackfruit")) return "jackfruit";
  if (name.includes("sapota")) return "sapota";
  if (name.includes("coconut")) return "coconut";

  if (name.includes("milk")) return "milk bottle";
  if (name.includes("butter")) return "butter";
  if (name.includes("cheese")) return "cheese";
  if (name.includes("paneer")) return "paneer";
  if (name.includes("curd") || name.includes("yogurt")) return "yogurt";
  if (name.includes("eggs")) return "eggs";
  if (name.includes("ghee")) return "ghee";
  if (name.includes("cream")) return "fresh cream";
  if (name.includes("khoya") || name.includes("mawa")) return "khoya";
  if (name.includes("lassi")) return "lassi";
  if (name.includes("ice cream")) return "ice cream";
  if (name.includes("capsicum")) return "bell pepper";

  if (category === "drinks") return "cold drink";
  if (category === "snack") return "snack food";
  if (category === "dessert") return "dessert";
  return product.name;
}

const CATEGORY_HD_FALLBACKS = {
  vegetable: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=80",
  fruit: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=500&auto=format&fit=crop&q=80",
  dairy: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80",
  drinks: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=80",
  snack: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=500&auto=format&fit=crop&q=80",
  dessert: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop&q=80"
};

function getProductImage(product) {
  if (!product) return "image/freshmart-logo.svg";

  const isBrokenService = typeof product.image === "string" && (
    product.image.includes("loremflickr.com") ||
    product.image.includes("encrypted-tbn0.gstatic.com") ||
    product.image.includes("freshmart-logo.svg")
  );

  // If product already points to a clean verified local image, return it
  if (product.image && (product.image.startsWith("image/") || product.image.startsWith("/image/"))) {
    const exact = normalizeImagePath(product.image);
    if (KNOWN_IMAGE_ASSETS.has(exact)) {
      return product.image;
    }
  }

  // First check if product has a direct valid web URL that is not broken/loremflickr
  if (product.image && /^(https?:|data:)/i.test(product.image) && !isBrokenService) {
    return product.image;
  }

  // Next check local asset library
  const localImage = resolveLocalImage(product);
  if (localImage && !localImage.includes("freshmart-logo.svg")) {
    return localImage;
  }

  // Provide category-curated HD food photography
  const cat = String(product.category || "").toLowerCase();
  return CATEGORY_HD_FALLBACKS[cat] || "image/spinach.png";
}

function money(value) {
  return `Rs. ${value}`;
}

function productPrice(product) {
  return `${money(product.price)}${product.unit ? ` ${product.unit}` : ""}`;
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function visibleProducts() {
  const qClean = searchTerm ? searchTerm.toLowerCase().trim() : "";
  let list = products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    if (!matchesCategory) return false;
    if (!qClean) return true;

    const pName = product.name.toLowerCase();
    const pCat = product.category.toLowerCase();

    // Direct / Substring match
    if (pName.includes(qClean) || pCat.includes(qClean) || qClean.includes(pName)) {
      return true;
    }

    // Fuzzy typo match via FreshAI engine if available
    if (window.FreshAI && typeof window.FreshAI.scoreProductMatch === "function") {
      return window.FreshAI.scoreProductMatch(pName, pCat, qClean) >= 28;
    }
    return false;
  });

  const sort = sortProducts ? sortProducts.value : "featured";

  if (sort === "low-high") {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (sort === "high-low") {
    list = [...list].sort((a, b) => b.price - a.price);
  } else if (sort === "name") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "rating") {
    list = [...list].sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
  }

  return list;
}

function renderProductCardHtml(product) {
  const safeName = product.name.replace(/'/g, "\\'");
  const cat = String(product.category || "").toLowerCase();
  const imgSrc = getProductImage(product);
  const fallbackSrc = CATEGORY_HD_FALLBACKS[cat] || "image/freshmart-logo.svg";

  return `
    <div class="col-lg-3 col-md-4 col-6 product-item" data-category="${product.category}">
      <article class="product-card h-100 position-relative">
        ${product.offer ? `<span class="offer-badge">${product.offer}</span>` : ""}
        <button type="button" class="wishlist-btn" onclick="toggleProductWishlist('${safeName}', this)" title="Add to Wishlist" aria-label="Add to Wishlist">
          <i class="fa-regular fa-heart"></i>
        </button>
        <div class="product-img-wrapper position-relative overflow-hidden cursor-pointer" onclick="openQuickView('${safeName}')">
          <img src="${imgSrc}" alt="${product.name}" loading="lazy" decoding="async" fetchpriority="low" onerror="this.onerror=null; this.src='${fallbackSrc}'">
          <div class="quick-view-overlay d-none d-md-flex align-items-center justify-content-center">
            <span class="badge bg-dark bg-opacity-75 rounded-pill px-3 py-2 text-white shadow"><i class="fa-solid fa-eye me-1"></i> Quick View</span>
          </div>
        </div>
        <div class="product-info">
          <span class="product-cat-tag">${product.category}</span>
          <h3 class="product-title" onclick="openQuickView('${safeName}')" style="cursor: pointer;">${product.name}</h3>
          <div class="product-meta">
            <span class="rating"><i class="fa-solid fa-star text-warning"></i> ${product.rating}</span>
            <span class="unit-text">${product.unit || ""}</span>
          </div>
          <div class="price-row">
            <span class="price-current">${money(product.price)}</span>
            ${product.oldPrice ? `<span class="price-old">${money(product.oldPrice)}</span>` : ""}
          </div>
          <div class="d-flex gap-2 mt-2">
            <button type="button" class="add-cart-btn flex-grow-1" onclick="addToCart('${safeName}')">
              <i class="fa-solid fa-cart-plus me-1"></i> Add To Cart
            </button>
            <button type="button" class="btn btn-outline-success btn-sm rounded-pill px-2" onclick="openQuickView('${safeName}')" title="Quick Details">
              <i class="fa-solid fa-eye"></i>
            </button>
          </div>
        </div>
      </article>
    </div>
  `;
}

function renderProducts() {
  if (!productContainer) return;

  const list = visibleProducts();
  const currentCount = list.length;

  if (!currentCount) {
    productContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="empty-state">
          <i class="fa-solid fa-basket-shopping fa-3x text-muted mb-3"></i>
          <h4>No products found</h4>
          <p class="text-muted">Try adjusting your search or category filter.</p>
        </div>
      </div>`;
    return;
  }

  const itemsToRender = list.slice(0, displayLimit);
  const cardsHtml = itemsToRender.map(renderProductCardHtml).join("");

  const loadMoreBtnHtml = (currentCount > displayLimit) ? `
    <div id="loadMoreWrap" class="col-12 text-center mt-4">
      <button id="loadMoreBtn" class="btn btn-outline-success btn-lg px-5 rounded-pill shadow-sm fw-bold" onclick="showMoreProducts()">
        <i class="fa-solid fa-angles-down me-2"></i> Load More Products (${currentCount - displayLimit} remaining)
      </button>
    </div>` : "";

  productContainer.innerHTML = cardsHtml + loadMoreBtnHtml;
}

function showMoreProducts() {
  const list = visibleProducts();
  const currentCount = list.length;
  const nextLimit = displayLimit + 24;
  const newItems = list.slice(displayLimit, nextLimit);
  displayLimit = nextLimit;

  const loadMoreWrap = document.getElementById("loadMoreWrap");
  if (loadMoreWrap) {
    loadMoreWrap.remove();
  }

  if (newItems.length > 0) {
    const fragment = document.createRange().createContextualFragment(newItems.map(renderProductCardHtml).join(""));
    productContainer.appendChild(fragment);
  }

  if (currentCount > displayLimit) {
    const btnHtml = `
      <div id="loadMoreWrap" class="col-12 text-center mt-4">
        <button id="loadMoreBtn" class="btn btn-outline-success btn-lg px-5 rounded-pill shadow-sm fw-bold" onclick="showMoreProducts()">
          <i class="fa-solid fa-angles-down me-2"></i> Load More Products (${currentCount - displayLimit} remaining)
        </button>
      </div>`;
    productContainer.insertAdjacentHTML("beforeend", btnHtml);
  }
}

/* Interactive Product Quick View & Wishlist Functions */
function toggleProductWishlist(productName, btn) {
  const icon = btn.querySelector("i");
  if (icon) {
    if (icon.classList.contains("fa-regular")) {
      icon.classList.remove("fa-regular");
      icon.classList.add("fa-solid", "text-danger");
      showToast(`❤️ Saved <strong>${productName}</strong> to your favorites!`, "success");
    } else {
      icon.classList.remove("fa-solid", "text-danger");
      icon.classList.add("fa-regular");
      showToast(`Removed <strong>${productName}</strong> from favorites.`, "info");
    }
  }
}

function openQuickView(productName) {
  const product = products.find(p => p.name.toLowerCase() === productName.toLowerCase());
  if (!product) return;

  let modalEl = document.getElementById("productQuickViewModal");
  if (!modalEl) {
    modalEl = document.createElement("div");
    modalEl.id = "productQuickViewModal";
    modalEl.className = "modal fade";
    modalEl.tabIndex = -1;
    document.body.appendChild(modalEl);
  }

  modalEl.innerHTML = `
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
        <div class="modal-header border-0 pb-0">
          <span class="badge bg-success-subtle text-success rounded-pill px-3 py-1 text-uppercase fw-bold">${product.category}</span>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body p-4 pt-2">
          <div class="row g-4 align-items-center">
            <div class="col-md-5 text-center">
              <div class="p-3 bg-light rounded-4 d-inline-block w-100 position-relative">
                ${product.offer ? `<span class="badge bg-danger position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill">${product.offer}</span>` : ""}
                <img src="${getProductImage(product)}" alt="${product.name}" class="img-fluid rounded-3" style="max-height: 240px; object-fit: contain;" onerror="this.onerror=null; this.src='${buildFallbackImageUrl(productPhotoQuery(product))}';">
              </div>
            </div>
            <div class="col-md-7">
              <h2 class="fw-bold text-dark mb-1">${product.name}</h2>
              <div class="d-flex align-items-center gap-2 mb-3">
                <span class="badge bg-warning text-dark"><i class="fa-solid fa-star me-1"></i> ${product.rating || "4.8"}</span>
                <span class="text-muted small">• Fresh Farm Guaranteed</span>
                <span class="badge bg-success-subtle text-success ms-auto"><i class="fa-solid fa-truck-fast me-1"></i> 30m Express</span>
              </div>
              <p class="text-secondary mb-3">${product.description || "Fresh, nutritious and sourced directly from certified organic partner farms with strict quality assurance."}</p>
              
              <div class="d-flex align-items-baseline gap-2 mb-4">
                <span class="fs-2 fw-bold text-success">${money(product.price)}</span>
                <span class="text-muted">${product.unit || ""}</span>
                ${product.oldPrice ? `<span class="text-decoration-line-through text-muted ms-2">${money(product.oldPrice)}</span>` : ""}
              </div>

              <div class="d-flex gap-3">
                <button type="button" class="btn btn-success btn-lg rounded-pill px-4 flex-grow-1 fw-bold shadow-sm" onclick="addToCart('${product.name.replace(/'/g, "\\'")}'); const m = document.getElementById('productQuickViewModal'); if (m && typeof bootstrap !== 'undefined') { const inst = bootstrap.Modal.getInstance(m); if (inst) inst.hide(); }">
                  <i class="fa-solid fa-cart-plus me-2"></i> Add to Cart
                </button>
                <button type="button" class="btn btn-outline-secondary btn-lg rounded-pill px-4" data-bs-dismiss="modal">
                  Keep Browsing
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  if (typeof bootstrap !== "undefined") {
    new bootstrap.Modal(modalEl).show();
  }
}

function renderSuggestions() {
  if (!suggestions) return;

  if (!searchTerm) {
    suggestions.innerHTML = "";
    suggestions.style.display = "none";
    return;
  }

  const q = searchTerm.toLowerCase().trim();
  let matches = [];

  // Direct substring matches first
  const directMatches = products.filter(
    (product) => product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q)
  );

  if (directMatches.length > 0) {
    matches = directMatches.slice(0, 7);
  } else if (window.FreshAI && typeof window.FreshAI.scoreProductMatch === "function") {
    // Fuzzy matching for misspelled searches
    matches = products
      .map(p => ({ p, score: window.FreshAI.scoreProductMatch(p.name, p.category, q) }))
      .filter(item => item.score >= 26)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map(item => item.p);
  }

  suggestions.style.display = "block";
  suggestions.innerHTML = matches.length
    ? matches.map((product) => `
        <button type="button" class="suggestion-item d-flex align-items-center justify-content-between w-100 border-0 bg-transparent py-2 px-3 text-start" onclick="selectProduct('${product.name.replace(/'/g, "\\'")}')">
          <div>
            <strong>${product.name}</strong>
            <small class="text-muted d-block">${product.category}</small>
          </div>
          <span class="badge bg-success">${money(product.price)}</span>
        </button>
      `).join("")
    : '<div class="suggestion-empty p-3 text-muted">No products matching search</div>';
}

let searchDebounceTimer = null;

function performSearch() {
  searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
  displayLimit = 24;
  renderSuggestions();
  renderProducts();
}

function searchProducts() {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(performSearch, 180);
}

function selectProduct(name) {
  clearTimeout(searchDebounceTimer);
  if (searchInput) {
    searchInput.value = name;
  }
  searchTerm = name.toLowerCase();
  renderSuggestions();
  renderProducts();
}

function filterProducts(category) {
  activeCategory = category;
  displayLimit = 24;

  document.querySelectorAll(".category-buttons button, .cat-pill").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === category);
  });

  renderProducts();
}

function showToast(message, type = "success") {
  let toastContainer = document.getElementById("toast-container");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "toast-container";
    toastContainer.style.cssText = "position: fixed; bottom: 20px; right: 20px; z-index: 9999;";
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement("div");
  toast.className = `alert alert-${type === "success" ? "success" : "info"} shadow-lg d-flex align-items-center gap-2 rounded-3 text-white bg-${type === "success" ? "dark" : "primary"}`;
  toast.style.cssText = "min-width: 250px; animation: fadeInUp 0.3s ease;";
  toast.innerHTML = `<i class="fa-solid fa-circle-check text-success"></i> <div>${message}</div>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

function addToCart(productName, customPrice) {
  const product = products.find((item) => item.name.toLowerCase() === productName.toLowerCase());
  const itemPrice = product ? product.price : (customPrice || 50);
  const itemName = product ? product.name : productName;

  const existingItem = cart.find((item) => item.name.toLowerCase() === itemName.toLowerCase());

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name: itemName, price: itemPrice, quantity: 1 });
  }

  saveCart();
  updateCart();
  showToast(`Added <strong>${itemName}</strong> to cart!`);

  // Log user activity to MongoDB
  try {
    const apiBase = window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1")
      ? (window.location.port === "5000" ? "" : "http://localhost:5000")
      : "";
    fetch(`${apiBase}/api/activity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CART_ADD_ITEM",
        details: { itemName, itemPrice, currentCartCount: cart.length }
      })
    }).catch(() => {});
  } catch (e) {}
}

function updateQuantity(index, change) {
  if (!cart[index]) return;

  cart[index].quantity += change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  updateCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCart();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCart();
}

function updateCart() {
  const cartItems = document.getElementById("cart-items");
  const totalPrice = document.getElementById("total-price");
  const cartCount = document.getElementById("cart-count");
  const floatingCartCount = document.getElementById("floating-cart-count");
  const emptyCart = document.getElementById("empty-cart");

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartCount) cartCount.textContent = totalItems;
  if (floatingCartCount) floatingCartCount.textContent = totalItems;
  if (totalPrice) totalPrice.textContent = total;
  if (emptyCart) emptyCart.hidden = cart.length > 0;

  if (!cartItems) return;

  cartItems.innerHTML = cart.map((item, index) => `
    <li class="list-group-item cart-item d-flex justify-content-between align-items-center py-2 px-3">
      <div>
        <strong class="d-block">${item.name}</strong>
        <small class="text-muted">${money(item.price)} x ${item.quantity} = ${money(item.price * item.quantity)}</small>
      </div>
      <div class="cart-actions d-flex align-items-center gap-2">
        <button type="button" class="btn btn-sm btn-outline-secondary px-2" onclick="updateQuantity(${index}, -1)">-</button>
        <span class="fw-bold px-1">${item.quantity}</span>
        <button type="button" class="btn btn-sm btn-outline-secondary px-2" onclick="updateQuantity(${index}, 1)">+</button>
        <button type="button" class="btn btn-sm btn-outline-danger ms-2" onclick="removeItem(${index})"><i class="fa-solid fa-trash"></i></button>
      </div>
    </li>
  `).join("");
}

function openCart() {
  const cartModal = document.getElementById("cartModal");
  if (!cartModal || typeof bootstrap === "undefined") return;
  new bootstrap.Modal(cartModal).show();
}

async function checkout() {
  if (!cart.length) {
    showToast("⚠️ Your cart is empty. Please add items to checkout.", "info");
    return;
  }

  const token = localStorage.getItem("freshmart_token") || localStorage.getItem("freshmartToken");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("freshmart_user") || localStorage.getItem("freshmartUser") || "null");
  } catch (e) {}

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Close cart modal
  const cartModalEl = document.getElementById("cartModal");
  if (cartModalEl && typeof bootstrap !== "undefined") {
    const modalInstance = bootstrap.Modal.getInstance(cartModalEl);
    if (modalInstance) modalInstance.hide();
  }

  showToast("⏳ Placing order and saving to database...", "info");

  try {
    const API_URL = (window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1"))
      ? (window.location.port === "5000" ? "" : "http://localhost:5000")
      : "";

    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}/api/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        items: cart,
        totalAmount: total,
        customerName: user ? user.name : "Valued Customer",
        userEmail: user ? user.email : "guest@freshmart.com",
        deliveryAddress: user?.address || "124 Market Street, FreshVille",
        paymentMethod: "COD"
      })
    });

    const data = await res.json();

    if (data.success) {
      showToast(`🎉 Order #${data.order.orderId} placed successfully!`, "success");
      const savedItems = [...cart];
      const orderId = data.order.orderId;
      
      // Store in localStorage so tracking.html can load it immediately
      const placedOrderObj = {
        id: orderId,
        items: savedItems,
        totalItems: savedItems.reduce((acc, i) => acc + (i.quantity || 1), 0),
        totalPrice: total,
        address: user?.address || "124 Market Street, FreshVille",
        placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: "Confirmed"
      };
      localStorage.setItem("freshmartPlacedOrder", JSON.stringify(placedOrderObj));
      if (user?.address) localStorage.setItem("freshmartDeliveryAddress", user.address);

      clearCart();
      showRealTimeBill(orderId, savedItems, total, user);
    } else {
      showToast("Error saving order: " + (data.message || "Please try again"), "error");
    }
  } catch (err) {
    console.error("Order error:", err);
    // Offline / fallback order simulation
    const mockOrderId = "FM-" + Math.floor(100000 + Math.random() * 900000);
    showToast("🎉 Order confirmed! Generating real-time bill...", "success");
    const savedItems = [...cart];
    
    const placedOrderObj = {
      id: mockOrderId,
      items: savedItems,
      totalItems: savedItems.reduce((acc, i) => acc + (i.quantity || 1), 0),
      totalPrice: total,
      address: user?.address || "124 Market Street, FreshVille",
      placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "Confirmed"
    };
    localStorage.setItem("freshmartPlacedOrder", JSON.stringify(placedOrderObj));

    clearCart();
    showRealTimeBill(mockOrderId, savedItems, total, user);
  }
}

function showRealTimeBill(orderId, items, total, user) {
  const modalEl = document.getElementById("billModal");
  const container = document.getElementById("billModalContent");
  const trackBtn = document.getElementById("billTrackBtn");
  if (!modalEl || !container) {
    window.location.href = `tracking.html?orderId=${orderId}`;
    return;
  }

  if (trackBtn) {
    trackBtn.href = `tracking.html?orderId=${orderId}`;
  }

  const invoiceNo = "INV-" + Math.floor(100000 + Math.random() * 900000);
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const gst = Math.round(total * 0.05);

  container.innerHTML = `
    <div style="font-family: inherit;">
      <div class="text-center pb-3 border-bottom border-dashed mb-3">
        <h4 class="fw-bold mb-1"><span class="text-dark">Fresh</span><span class="text-success">Mart</span> Express</h4>
        <p class="text-muted small mb-0">Powai Mega DarkStore #04 &bull; Sourced Farm Fresh Daily</p>
        <span class="badge bg-success-subtle text-success mt-1">10-Minute Lightning Delivery</span>
      </div>

      <div class="row g-2 small mb-3 pb-3 border-bottom">
        <div class="col-6">
          <span class="text-muted d-block" style="font-size: 11px;">INVOICE NO</span>
          <strong class="font-monospace">${invoiceNo}</strong>
        </div>
        <div class="col-6 text-end">
          <span class="text-muted d-block" style="font-size: 11px;">ORDER ID</span>
          <strong class="font-monospace text-success">${orderId}</strong>
        </div>
        <div class="col-6">
          <span class="text-muted d-block" style="font-size: 11px;">DATE & TIME</span>
          <span>${dateStr} at ${timeStr}</span>
        </div>
        <div class="col-6 text-end">
          <span class="text-muted d-block" style="font-size: 11px;">PAYMENT</span>
          <span class="badge bg-light text-dark border">Cash on Delivery</span>
        </div>
      </div>

      <div class="small mb-3 pb-2 border-bottom">
        <span class="text-muted d-block mb-1" style="font-size: 11px;">BILLED TO</span>
        <div class="fw-bold text-dark">${user ? user.name : "Valued Customer"}</div>
        <div class="text-muted">${user ? user.email : "guest@freshmart.com"}</div>
        <div class="text-muted small mt-1"><i class="fa-solid fa-location-dot text-danger me-1"></i> ${user?.address || "124 Market Street, FreshVille"}</div>
      </div>

      <div class="table-responsive mb-3">
        <table class="table table-sm align-middle mb-0" style="font-size: 13px;">
          <thead class="table-light">
            <tr>
              <th>Item</th>
              <th class="text-center">Qty</th>
              <th class="text-end">Rate</th>
              <th class="text-end">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td class="fw-semibold text-dark">${item.name}</td>
                <td class="text-center text-secondary">${item.quantity}</td>
                <td class="text-end text-muted">Rs. ${item.price}</td>
                <td class="text-end fw-bold text-dark">Rs. ${item.price * item.quantity}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <div class="border-top pt-2 small">
        <div class="d-flex justify-content-between text-muted mb-1">
          <span>Subtotal</span>
          <span>Rs. ${total}</span>
        </div>
        <div class="d-flex justify-content-between text-muted mb-1">
          <span>GST (5% Included)</span>
          <span>Rs. ${gst}</span>
        </div>
        <div class="d-flex justify-content-between text-muted mb-1">
          <span>Express Delivery</span>
          <span class="text-success fw-bold">FREE</span>
        </div>
        <div class="d-flex justify-content-between fs-6 fw-bold border-top pt-2 text-dark mt-2">
          <span>Total Payable</span>
          <span class="text-success">Rs. ${total}</span>
        </div>
      </div>

      <div class="bg-light rounded-3 p-2 text-center mt-3 border">
        <small class="text-muted d-flex align-items-center justify-content-center gap-1">
          <i class="fa-solid fa-shield-check text-success"></i> Digitally Signed & Authenticated Invoice
        </small>
      </div>
    </div>
  `;

  if (typeof bootstrap !== "undefined") {
    new bootstrap.Modal(modalEl).show();
  }
}

async function viewOrderHistory() {
  const modalEl = document.getElementById("ordersModal");
  const container = document.getElementById("ordersListContainer");
  if (!modalEl || !container) return;

  if (typeof bootstrap !== "undefined") {
    new bootstrap.Modal(modalEl).show();
  }

  container.innerHTML = `
    <div class="text-center py-4 text-muted">
      <i class="fa-solid fa-spinner fa-spin fa-2x mb-2"></i>
      <p>Loading your orders from database...</p>
    </div>
  `;

  try {
    const API_URL = (window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1"))
      ? (window.location.port === "5000" ? "" : "http://localhost:5000")
      : "";
    const token = localStorage.getItem("freshmart_token") || localStorage.getItem("freshmartToken");
    let user = null;
    try { user = JSON.parse(localStorage.getItem("freshmart_user") || localStorage.getItem("freshmartUser") || "null"); } catch(e) {}

    const headers = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const url = user?.email ? `${API_URL}/api/orders?email=${encodeURIComponent(user.email)}` : `${API_URL}/api/orders`;
    const res = await fetch(url, { headers });
    const data = await res.json();

    if (data.success && data.orders && data.orders.length > 0) {
      container.innerHTML = data.orders.map(order => `
        <div class="card mb-3 border-0 shadow-sm rounded-3 p-3 bg-light">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-success py-1 px-2"><i class="fa-solid fa-box me-1"></i> ${order.orderId}</span>
            <span class="text-muted small">${new Date(order.createdAt).toLocaleDateString()} ${new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div class="mb-2">
            <strong class="text-dark">Total: Rs. ${order.totalAmount}</strong> · <span class="badge bg-primary text-white">${order.status}</span>
          </div>
          <ul class="list-unstyled mb-2 text-secondary small">
            ${order.items.slice(0, 3).map(i => `<li>• ${i.name} x ${i.quantity}</li>`).join("")}
            ${order.items.length > 3 ? `<li><em>+ ${order.items.length - 3} more items</em></li>` : ""}
          </ul>
          <div class="d-flex justify-content-between align-items-center mt-2 border-top pt-2">
            <small class="text-muted"><i class="fa-solid fa-shield-check me-1 text-success"></i> Verified Order</small>
            <a href="tracking.html?orderId=${order.orderId}" class="btn btn-xs btn-outline-success rounded-pill px-3 py-1">Track Order</a>
          </div>
        </div>
      `).join("");
    } else {
      container.innerHTML = `
        <div class="text-center py-5 text-muted">
          <i class="fa-solid fa-receipt fa-3x mb-3 text-secondary"></i>
          <h5>No previous orders found</h5>
          <p class="small">Add fresh items to your cart and checkout to create your first order!</p>
          <a href="#products" class="btn btn-sm btn-success rounded-pill px-4" data-bs-dismiss="modal">Start Shopping</a>
        </div>
      `;
    }
  } catch (err) {
    container.innerHTML = `
      <div class="alert alert-warning">
        Could not connect to database to fetch orders. Please check if the FreshMart server is active.
      </div>
    `;
  }
}

function initNavbarAuth() {
  const container = document.getElementById("navAuthContainer");
  const dbText = document.getElementById("navDbText");
  const dbDot = document.querySelector("#navDbBadge .db-status-dot");
  if (!container) return;

  // Check backend & DB status
  const API_URL = (window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1"))
    ? (window.location.port === "5000" ? "" : "http://localhost:5000")
    : "";

  fetch(`${API_URL}/api/health`)
    .then(r => r.json())
    .then(data => {
      if (dbText) {
        dbText.textContent = data.database.includes("MongoDB") ? "MongoDB Live" : "DB Fallback Live";
      }
      if (dbDot) {
        dbDot.style.background = "#10b981";
        dbDot.style.boxShadow = "0 0 6px #10b981";
      }
    })
    .catch(() => {
      if (dbText) dbText.textContent = "Server Offline";
      if (dbDot) dbDot.style.background = "#ef4444";
    });

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("freshmartUser") || "null");
  } catch (e) {}

  if (user && user.name) {
    const firstName = user.name.split(" ")[0];
    const isAdmin = user.role === "admin";
    container.innerHTML = `
      ${isAdmin ? `
      <a href="admin.html" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold me-1 d-none d-sm-inline-flex align-items-center gap-1 shadow-sm" title="Open Store Command & Control Portal">
        <i class="fa-solid fa-shield-halved text-primary"></i> Admin Center
      </a>
      ` : ""}
      <div class="dropdown">
        <button class="btn btn-outline-dark rounded-pill px-3 py-1 dropdown-toggle d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
          <div class="rounded-circle ${isAdmin ? 'bg-primary' : 'bg-success'} text-white d-inline-flex align-items-center justify-content-center" style="width: 26px; height: 26px; font-size: 0.75rem; font-weight: 700;">
            ${firstName[0].toUpperCase()}
          </div>
          <span class="fw-bold small text-dark">${firstName} ${isAdmin ? '<span class="badge bg-primary-subtle text-primary ms-1" style="font-size: 0.65rem;">ADMIN</span>' : ''}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end shadow-lg rounded-3 border-0 py-2" style="min-width: 200px;">
          <li class="px-3 py-1 border-bottom mb-2">
            <small class="text-muted d-block" style="font-size: 0.75rem;">Signed in as</small>
            <strong class="d-block text-truncate" style="font-size: 0.85rem;">${user.email}</strong>
          </li>
          <li>
            <button class="dropdown-item py-2" type="button" onclick="viewOrderHistory()">
              <i class="fa-solid fa-clock-rotate-left me-2 text-success"></i> My Orders
            </button>
          </li>
          <li>
            <a class="dropdown-item py-2" href="tracking.html">
              <i class="fa-solid fa-location-dot me-2 text-primary"></i> Track Order
            </a>
          </li>
          ${user.role === "admin" ? `
          <li>
            <a class="dropdown-item py-2 fw-bold text-primary" href="admin.html">
              <i class="fa-solid fa-shield-halved me-2"></i> Admin Command Center
            </a>
          </li>
          ` : ""}
          <li><hr class="dropdown-divider"></li>
          <li>
            <button class="dropdown-item py-2 text-danger" type="button" onclick="logoutUser()">
              <i class="fa-solid fa-arrow-right-from-bracket me-2"></i> Log Out
            </button>
          </li>
        </ul>
      </div>
    `;
  } else if (sessionStorage.getItem("freshmartGuest") === "true") {
    container.innerHTML = `
      <div class="d-inline-flex align-items-center gap-2">
        <span class="badge bg-secondary text-white px-2 py-1 rounded-pill" style="font-size: 0.72rem; font-weight: 600;">
          <i class="fa-solid fa-user-clock me-1"></i> Guest Mode
        </span>
        <a id="navLoginBtn" href="login.html" class="btn btn-sm btn-outline-success rounded-pill px-3 fw-semibold">
          Sign In
        </a>
      </div>
    `;
  } else {
    container.innerHTML = `
      <a id="navLoginBtn" href="login.html" class="btn btn-light rounded-pill px-3 fw-semibold">
        <i class="fa-solid fa-user me-1"></i> Login
      </a>
    `;
  }
}

function logoutUser() {
  localStorage.removeItem("freshmartToken");
  localStorage.removeItem("freshmartUser");
  sessionStorage.removeItem("freshmartGuest");
  showToast("Logged out successfully.", "info");
  setTimeout(() => {
    window.location.href = "login.html";
  }, 500);
}

/* Dynamic Daily Fresh & Trending Spotlight Section */
const DAILY_SPOTLIGHT_SETS = [
  // Set 1: Morning Fresh Harvest & Royal Cuisine
  [
    {
      type: "harvest",
      badge: "Morning Harvest",
      tagClass: "spotlight-tag-harvest",
      title: "Handpicked Organic Ratnagiri Alphonso",
      subtitle: "Farm Direct • Grade A1",
      desc: "Sun-ripened, naturally sweet with rich golden pulp. Sourced fresh at 5:00 AM.",
      price: 150,
      oldPrice: 190,
      unit: "/ kg",
      link: "#products",
      img: "image/mango.png",
      actionText: "Shop Fresh",
      actionIcon: "fa-cart-plus",
      hero: true
    },
    {
      type: "recipe",
      badge: "Daily Chef Special",
      tagClass: "spotlight-tag-recipe",
      title: "Velvety Palak Paneer",
      subtitle: "AI Recipe of the Day",
      desc: "Rich blanched spinach blended with garlic and soft artisanal paneer cubes.",
      prepTime: "25 mins",
      link: "#recipes",
      img: "image/Palak-paneer.png",
      actionText: "Cook Recipe",
      actionIcon: "fa-utensils",
      recipeId: "palak-paneer"
    },
    {
      type: "trending",
      badge: "Trending #1 in Surat",
      tagClass: "spotlight-tag-trending",
      title: "Royal Mango Lassi & Smoothies",
      subtitle: "Chilled Superstars",
      desc: "Thick creamy probiotic dahi blended with crushed cardamom and saffron strands.",
      price: 65,
      oldPrice: 85,
      unit: "/ 300ml",
      link: "#products",
      img: "image/mango-lassi.png",
      actionText: "Order Cold",
      actionIcon: "fa-bolt"
    }
  ],
  // Set 2: Healthy Fitness & Superfood Detox
  [
    {
      type: "harvest",
      badge: "Zero-Chemicals Farm",
      tagClass: "spotlight-tag-harvest",
      title: "Crisp Green Broccoli & Swiss Greens",
      subtitle: "Immunity Boosters",
      desc: "100% pesticide-free organic brassica greens rich in Vitamin C, K and fiber.",
      price: 90,
      oldPrice: 120,
      unit: "/ pc",
      link: "#products",
      img: "image/Broccoli.png",
      actionText: "Shop Greens",
      actionIcon: "fa-leaf",
      hero: true
    },
    {
      type: "recipe",
      badge: "Daily High-Protein Breakfast",
      tagClass: "spotlight-tag-recipe",
      title: "Creamy Avocado & Poached Egg Toast",
      subtitle: "Keto Chef Selection",
      desc: "Mashed Hass avocado with Himalayan pink salt, microgreens, and poached egg.",
      prepTime: "12 mins",
      link: "#recipes",
      img: "image/avocado-toast.png",
      actionText: "View Recipe",
      actionIcon: "fa-kitchen-set",
      recipeId: "avocado-toast"
    },
    {
      type: "trending",
      badge: "Most Ordered Today",
      tagClass: "spotlight-tag-trending",
      title: "Farm Fresh Malai Paneer",
      subtitle: "Freshness Guaranteed",
      desc: "Soft melt-in-mouth cottage cheese crafted from whole buffalo milk this morning.",
      price: 90,
      oldPrice: 110,
      unit: "/ 200g",
      link: "#products",
      img: "image/paneer.png",
      actionText: "Grab Deal",
      actionIcon: "fa-cart-shopping"
    }
  ],
  // Set 3: Exotic Flavors & Summer Refreshers
  [
    {
      type: "harvest",
      badge: "Exotic Selection",
      tagClass: "spotlight-tag-exclusive",
      title: "Sweet Exotic Berry & Red Grape Medley",
      subtitle: "Antioxidant Champions",
      desc: "Plump, crispy seedless grapes and imported berry punnets burst with juiciness.",
      price: 180,
      oldPrice: 230,
      unit: "/ 500g",
      link: "#products",
      img: "image/grapes.png",
      actionText: "Explore Berries",
      actionIcon: "fa-basket-shopping",
      hero: true
    },
    {
      type: "recipe",
      badge: "Gourmet Dinner Idea",
      tagClass: "spotlight-tag-recipe",
      title: "Zucchini Noodle Garlic Pasta",
      subtitle: "Low-Carb Italian Style",
      desc: "Tender crisp zoodles tossed in extra virgin olive oil, herbs and aged cheese.",
      prepTime: "15 mins",
      link: "#recipes",
      img: "image/zoodle-pasta.png",
      actionText: "Cook Zoodles",
      actionIcon: "fa-fire-burner",
      recipeId: "zoodle-pasta"
    },
    {
      type: "trending",
      badge: "Summer Bestseller",
      tagClass: "spotlight-tag-trending",
      title: "Cold-Pressed Beet & Carrot Glow Elixir",
      subtitle: "Raw & Pure 100%",
      desc: "Cold pressed without added sugar or preservatives. Packed with iron and nitric oxide.",
      price: 80,
      oldPrice: 100,
      unit: "/ 250ml",
      link: "#products",
      img: "image/beetroot.png",
      actionText: "Order Juice",
      actionIcon: "fa-wine-bottle"
    }
  ]
];

let currentSpotlightSetIndex = 0;
let currentSpotlightFilter = "all";

function renderDailySpotlightGrid() {
  const grid = document.getElementById("dailyFreshGrid");
  if (!grid) return;

  const currentSet = DAILY_SPOTLIGHT_SETS[currentSpotlightSetIndex];
  const items = currentSpotlightFilter === "all"
    ? currentSet
    : currentSet.filter(item => item.type === currentSpotlightFilter);

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5 text-muted">
        <i class="fa-solid fa-sparkles fa-2x mb-2 text-success"></i>
        <p>No spotlight items match the selected filter. Switch tabs to explore more!</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(item => `
    <a class="spotlight-card ${item.hero ? 'spotlight-card-hero' : ''}" href="${item.link}" aria-label="${item.title}">
      <img src="${item.img}" alt="${item.title}" loading="lazy" onerror="this.onerror=null; this.src='image/freshmart-logo.svg';">
      <span class="spotlight-tag-badge ${item.tagClass}">
        ${item.badge}
      </span>
      <div class="spotlight-card-content">
        <span class="spotlight-subtitle">${item.subtitle}</span>
        <h3 class="spotlight-title">${item.title}</h3>
        <p class="spotlight-desc">${item.desc}</p>
        <div class="spotlight-footer">
          <div>
            ${item.price ? `
              <span class="spotlight-price">Rs. ${item.price} <small class="text-light opacity-75" style="font-size: 11px;">${item.unit || ''}</small></span>
              ${item.oldPrice ? `<del>Rs. ${item.oldPrice}</del>` : ''}
            ` : `
              <span class="badge bg-warning text-dark"><i class="fa-solid fa-clock me-1"></i> ${item.prepTime || '20 mins'}</span>
            `}
          </div>
          <span class="spotlight-action-btn">
            <i class="fa-solid ${item.actionIcon}"></i> ${item.actionText}
          </span>
        </div>
      </div>
    </a>
  `).join("");
}

function filterDailySpotlight(filter, btn) {
  currentSpotlightFilter = filter;
  document.querySelectorAll(".spotlight-filter-tabs .btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");

  const grid = document.getElementById("dailyFreshGrid");
  if (grid) {
    grid.style.opacity = "0.4";
    grid.style.transform = "scale(0.99)";
    grid.style.transition = "all 0.2s ease";
    setTimeout(() => {
      renderDailySpotlightGrid();
      grid.style.opacity = "1";
      grid.style.transform = "scale(1)";
    }, 150);
  }
}

function refreshDailyFreshSection() {
  const grid = document.getElementById("dailyFreshGrid");
  const icon = document.getElementById("refreshIcon");
  if (!grid) return;

  if (icon) {
    icon.classList.add("fa-spin");
  }

  currentSpotlightSetIndex = (currentSpotlightSetIndex + 1) % DAILY_SPOTLIGHT_SETS.length;

  grid.style.opacity = "0.3";
  grid.style.transform = "translateY(8px)";
  grid.style.transition = "all 0.25s ease";

  setTimeout(() => {
    renderDailySpotlightGrid();
    grid.style.opacity = "1";
    grid.style.transform = "translateY(0)";
    if (icon) icon.classList.remove("fa-spin");
    showToast("✨ Refreshed with today's newest harvests, trending picks & recipes!", "success");
  }, 250);
}

/* Voice search feature */
function startVoiceSearch() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert("Speech recognition is not supported in your browser. Try Chrome or Edge.");
    return;
  }
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.start();

  const micBtn = document.getElementById("micBtn");
  if (micBtn) micBtn.classList.add("listening");

  recognition.onresult = function (event) {
    const transcript = event.results[0][0].transcript;
    if (searchInput) {
      searchInput.value = transcript;
      searchProducts();
    }
    if (micBtn) micBtn.classList.remove("listening");
  };

  recognition.onerror = function () {
    if (micBtn) micBtn.classList.remove("listening");
  };
  recognition.onend = function () {
    if (micBtn) micBtn.classList.remove("listening");
  };
}

/* Event listeners initialization */
async function fetchProductsFromBackend() {
  try {
    // If already preloaded via master products-data.js (1,319 items), avoid heavy 1.5MB redundant network roundtrip
    if (Array.isArray(window.ALL_FRESHMART_PRODUCTS) && window.ALL_FRESHMART_PRODUCTS.length > 0) {
      return;
    }

    const apiBase = window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1")
      ? (window.location.port === "5000" ? "" : "http://localhost:5000")
      : "";
    const res = await fetch(`${apiBase}/api/products`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.products) && data.products.length > 0) {
        products = data.products;
        console.log(`[FreshMart] Loaded ${products.length} live products directly from MongoDB.`);
        renderProducts();
      }
    }
  } catch (err) {
    console.warn("[FreshMart] Backend product sync unavailable; running on built-in catalog.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (searchInput) searchInput.addEventListener("input", searchProducts);
  if (sortProducts) sortProducts.addEventListener("change", renderProducts);

  document.querySelectorAll(".category-buttons button, .cat-pill").forEach((button) => {
    button.addEventListener("click", () => filterProducts(button.dataset.category));
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".search-container") && suggestions) {
      suggestions.style.display = "none";
    }
  });

  renderProducts();
  renderDailySpotlightGrid();
  fetchProductsFromBackend();
  updateCart();
  initNavbarAuth();
});
