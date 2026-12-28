/* ============================================================
   FreshMart — Extra AI Features  (ai-extra.js)
   Adds 3 new AI features on top of existing ai.js + ai-ui.js:
     1. AI Calorie & Nutrition Estimator
     2. AI Budget Basket Planner
     3. AI Smart "Trending Now" Live Feed
   Zero changes to any existing file.
   ============================================================ */

(function () {
  "use strict";

  /* Re-render existing sections when extra products load */
  document.addEventListener("productsExtended", function () {
    if (typeof renderProducts === "function") renderProducts();
    if (typeof loadRecommender === "function") loadRecommender();
  });

  /* ── Toast helper (local copy so this file is self-contained) ── */
  function toast(title, text, type) {
    type = type || "success";
    const iconMap = { success: "fa-circle-check", error: "fa-circle-xmark", info: "fa-circle-info", warning: "fa-triangle-exclamation" };
    let c = document.getElementById("toast-container");
    if (!c) { c = document.createElement("div"); c.id = "toast-container"; document.body.appendChild(c); }
    const t = document.createElement("div");
    t.className = "toast-msg " + type;
    t.innerHTML = '<i class="fa-solid ' + (iconMap[type] || iconMap.info) + '"></i><div class="toast-body"><div class="toast-title">' + title + '</div><div class="toast-text">' + text + '</div></div><button class="toast-close" onclick="this.parentElement.remove()">✕</button><div class="toast-progress"></div>';
    c.appendChild(t);
    setTimeout(function () { t.classList.add("hide"); setTimeout(function () { t.remove(); }, 350); }, 3200);
  }

  document.addEventListener("DOMContentLoaded", function () {
    injectNutritionWidget();
    injectBudgetBasket();
    injectTrendingSection();
    extendAITags();
    extendAffinity();
    extendMealPlans();
    extendBotIntents();
  });

  /* ============================================================
     FEATURE 5 — AI CALORIE & NUTRITION ESTIMATOR
     Shows estimated calories + nutrients for cart items
     ============================================================ */
  const NUTRITION_DB = {
    "Potato": { cal: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2.2, emoji: "🥔" },
    "Beetroot": { cal: 43, protein: 1.6, carbs: 10, fat: 0.2, fiber: 2.8, emoji: "🫀" },
    "Zucchini": { cal: 17, protein: 1.2, carbs: 3, fat: 0.3, fiber: 1.0, emoji: "🥒" },
    "Onion": { cal: 40, protein: 1.1, carbs: 9, fat: 0.1, fiber: 1.7, emoji: "🧅" },
    "Tomato": { cal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, emoji: "🍅" },
    "Carrot": { cal: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8, emoji: "🥕" },
    "Cabbage": { cal: 25, protein: 1.3, carbs: 5.8, fat: 0.1, fiber: 2.5, emoji: "🥬" },
    "Garlic": { cal: 149, protein: 6.4, carbs: 33, fat: 0.5, fiber: 2.1, emoji: "🧄" },
    "Spinach": { cal: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, emoji: "🥬" },
    "Broccoli": { cal: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, emoji: "🥦" },
    "Capsicum": { cal: 31, protein: 1, carbs: 6, fat: 0.3, fiber: 2.1, emoji: "🫑" },
    "Cauliflower": { cal: 25, protein: 1.9, carbs: 5, fat: 0.3, fiber: 2.0, emoji: "🥦" },
    "Sweet Corn": { cal: 86, protein: 3.2, carbs: 19, fat: 1.2, fiber: 2.7, emoji: "🌽" },
    "Mushroom": { cal: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1.0, emoji: "🍄" },
    "Banana": { cal: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, emoji: "🍌" },
    "Mango": { cal: 60, protein: 0.8, carbs: 15, fat: 0.4, fiber: 1.6, emoji: "🥭" },
    "Apple": { cal: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, emoji: "🍎" },
    "Orange": { cal: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4, emoji: "🍊" },
    "Strawberry": { cal: 32, protein: 0.7, carbs: 7.7, fat: 0.3, fiber: 2.0, emoji: "🍓" },
    "Grapes": { cal: 69, protein: 0.7, carbs: 18, fat: 0.2, fiber: 0.9, emoji: "🍇" },
    "Watermelon": { cal: 30, protein: 0.6, carbs: 7.6, fat: 0.2, fiber: 0.4, emoji: "🍉" },
    "Pomegranate": { cal: 83, protein: 1.7, carbs: 19, fat: 1.2, fiber: 4.0, emoji: "❤️" },
    "Avocado": { cal: 160, protein: 2, carbs: 9, fat: 15, fiber: 7.0, emoji: "🥑" },
    "Fresh Kiwi": { cal: 61, protein: 1.1, carbs: 15, fat: 0.5, fiber: 3.0, emoji: "🥝" },
    "Papaya": { cal: 43, protein: 0.5, carbs: 11, fat: 0.3, fiber: 1.7, emoji: "🍈" },
    "Amul Milk": { cal: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0, emoji: "🥛" },
    "Paneer": { cal: 265, protein: 18, carbs: 3, fat: 20, fiber: 0, emoji: "🧀" },
    "Yogurt": { cal: 59, protein: 3.5, carbs: 5, fat: 3.3, fiber: 0, emoji: "🥛" },
    "Curd": { cal: 62, protein: 3.1, carbs: 5, fat: 3.4, fiber: 0, emoji: "🥣" },
    "Ghee": { cal: 900, protein: 0, carbs: 0, fat: 100, fiber: 0, emoji: "🫙" },
    "Butter": { cal: 717, protein: 0.9, carbs: 0.1, fat: 81, fiber: 0, emoji: "🧈" },
    "Cheese": { cal: 402, protein: 25, carbs: 1.3, fat: 33, fiber: 0, emoji: "🧀" },
    "Mango Yogurt": { cal: 90, protein: 3, carbs: 15, fat: 2.5, fiber: 0.3, emoji: "🥭" },
    "Chocolate Ice Cream": { cal: 207, protein: 3.5, carbs: 28, fat: 10, fiber: 0.7, emoji: "🍫" },
    "Gulab Jamun": { cal: 175, protein: 3, carbs: 33, fat: 5, fiber: 0.2, emoji: "🟤" },
    "Mango Kulfi": { cal: 140, protein: 2.5, carbs: 22, fat: 5.5, fiber: 0, emoji: "🍡" },
    "Potato Chips": { cal: 536, protein: 7, carbs: 53, fat: 35, fiber: 4.8, emoji: "🍟" },
    "Peanuts": { cal: 567, protein: 26, carbs: 16, fat: 49, fiber: 8.5, emoji: "🥜" },
    "Popcorn": { cal: 375, protein: 11, carbs: 74, fat: 4.5, fiber: 14.5, emoji: "🍿" },
    "Coconut Water": { cal: 19, protein: 0.7, carbs: 3.7, fat: 0.2, fiber: 1.1, emoji: "🥥" },
    "Lassi": { cal: 73, protein: 3.4, carbs: 7.8, fat: 3.2, fiber: 0, emoji: "🥛" },
    "Orange Juice": { cal: 45, protein: 0.7, carbs: 10, fat: 0.2, fiber: 0.2, emoji: "🍊" },
    "Green Tea": { cal: 2, protein: 0.2, carbs: 0, fat: 0, fiber: 0, emoji: "🍵" },
  };

  function injectNutritionWidget() {
    /* Add "Nutrition" button to cart modal footer */
    const cartFooter = document.querySelector("#cartModal .modal-footer");
    if (!cartFooter) return;

    const btn = document.createElement("button");
    btn.className = "btn btn-outline-info";
    btn.type = "button";
    btn.id = "nutritionBtn";
    btn.innerHTML = '<i class="fa-solid fa-apple-whole"></i> Nutrition';
    btn.onclick = openNutritionPanel;
    cartFooter.insertBefore(btn, cartFooter.firstChild);

    /* Inject nutrition panel modal */
    const modal = document.createElement("div");
    modal.innerHTML = `
      <div id="nutritionModal" class="nutrition-overlay" onclick="closeNutrition(event)">
        <div class="nutrition-box">
          <div class="nutrition-header">
            <div>
              <span class="ai-pill"><i class="fa-solid fa-brain"></i> AI Nutrition</span>
              <h3>Cart Nutrition Summary</h3>
            </div>
            <button class="nutrition-close" onclick="closeNutrition()">✕</button>
          </div>
          <div id="nutritionContent" class="nutrition-content"></div>
        </div>
      </div>`;
    document.body.appendChild(modal.firstElementChild);
  }

  window.openNutritionPanel = function () {
    /* close cart modal first */
    const cartEl = document.getElementById("cartModal");
    if (cartEl) {
      const bsModal = bootstrap && bootstrap.Modal.getInstance(cartEl);
      if (bsModal) bsModal.hide();
    }
    setTimeout(function () { renderNutrition(); }, 300);
  };

  window.closeNutrition = function (e) {
    if (e && e.target !== document.getElementById("nutritionModal")) return;
    const el = document.getElementById("nutritionModal");
    if (el) el.style.display = "none";
  };

  function renderNutrition() {
    const cartData = JSON.parse(localStorage.getItem("freshmartCart") || "[]");
    const modal = document.getElementById("nutritionModal");
    const content = document.getElementById("nutritionContent");
    if (!modal || !content) return;

    if (!cartData.length) {
      content.innerHTML = '<div class="nutrition-empty"><i class="fa-solid fa-cart-shopping"></i><p>Add items to your cart to see nutrition info!</p></div>';
      modal.style.display = "flex";
      return;
    }

    let totalCal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0, totalFiber = 0;
    const rows = cartData.map(function (item) {
      const n = NUTRITION_DB[item.name];
      if (!n) return "";
      const factor = item.quantity;
      totalCal += n.cal * factor;
      totalProtein += n.protein * factor;
      totalCarbs += n.carbs * factor;
      totalFat += n.fat * factor;
      totalFiber += n.fiber * factor;
      return `
        <div class="nutrition-row">
          <span class="nutrition-emoji">${n.emoji}</span>
          <div class="nutrition-name">
            <strong>${item.name}</strong>
            <span>×${item.quantity} serving${item.quantity > 1 ? "s" : ""}</span>
          </div>
          <div class="nutrition-macros">
            <span title="Calories">${Math.round(n.cal * factor)} kcal</span>
            <span title="Protein">${(n.protein * factor).toFixed(1)}g P</span>
            <span title="Carbs">${(n.carbs * factor).toFixed(1)}g C</span>
            <span title="Fat">${(n.fat * factor).toFixed(1)}g F</span>
          </div>
        </div>`;
    }).join("");

    const calorieLevel = totalCal < 500 ? "🟢 Light" : totalCal < 1200 ? "🟡 Moderate" : "🔴 High Calorie";

    content.innerHTML = `
      <div class="nutrition-total-card">
        <div class="nutrition-total-row">
          <div class="nt-stat"><span>${Math.round(totalCal)}</span><small>kcal</small></div>
          <div class="nt-stat"><span>${totalProtein.toFixed(1)}g</span><small>Protein</small></div>
          <div class="nt-stat"><span>${totalCarbs.toFixed(1)}g</span><small>Carbs</small></div>
          <div class="nt-stat"><span>${totalFat.toFixed(1)}g</span><small>Fat</small></div>
          <div class="nt-stat"><span>${totalFiber.toFixed(1)}g</span><small>Fiber</small></div>
        </div>
        <div class="nt-level">AI Verdict: <strong>${calorieLevel}</strong></div>
      </div>
      <div class="nutrition-list">${rows || '<p style="color:var(--muted);text-align:center;padding:20px">No nutrition data for selected items.</p>'}</div>`;
    modal.style.display = "flex";
  }

  /* ============================================================
     FEATURE 6 — AI BUDGET BASKET PLANNER
     User sets a budget → AI auto-selects best value cart
     ============================================================ */
  function injectBudgetBasket() {
    const offerSection = document.querySelector(".offer-banner");
    if (!offerSection) return;

    const section = document.createElement("section");
    section.className = "container mt-5";
    section.id = "budget-basket";
    section.innerHTML = `
      <div class="budget-box">
        <div class="budget-header">
          <span class="ai-pill"><i class="fa-solid fa-robot"></i> AI Budget</span>
          <h2>Smart Budget Basket</h2>
          <p>Tell AI your budget — it builds the perfect balanced grocery cart for you!</p>
        </div>
        <div class="budget-controls">
          <div class="budget-amount-display">
            <span>Rs. <span id="budgetValue">300</span></span>
          </div>
          <input type="range" id="budgetSlider" min="100" max="2000" step="50" value="300"
            oninput="updateBudgetDisplay(this.value)">
          <div class="budget-range-labels"><span>Rs. 100</span><span>Rs. 2000</span></div>
          <div class="budget-categories">
            <label><input type="checkbox" value="vegetable" checked> Veggies</label>
            <label><input type="checkbox" value="fruit" checked> Fruits</label>
            <label><input type="checkbox" value="dairy" checked> Dairy</label>
            <label><input type="checkbox" value="drinks"> Drinks</label>
            <label><input type="checkbox" value="snack"> Snacks</label>
            <label><input type="checkbox" value="dessert"> Desserts</label>
          </div>
          <button class="build-basket-btn" onclick="buildAIBasket()">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Build My Basket
          </button>
        </div>
        <div id="basketResult" class="basket-result" style="display:none"></div>
      </div>`;

    offerSection.parentElement.insertBefore(section, offerSection.nextSibling);
  }

  window.updateBudgetDisplay = function (val) {
    const el = document.getElementById("budgetValue");
    if (el) el.textContent = val;
  };

  window.buildAIBasket = function () {
    const budget = parseInt(document.getElementById("budgetSlider").value);
    const checkedCats = Array.from(document.querySelectorAll(".budget-categories input:checked"))
      .map(function (c) { return c.value; });

    if (!checkedCats.length) { toast("No categories", "Please select at least one category!", "warning"); return; }

    const allProducts = typeof products !== "undefined" ? products : [];
    const eligible = allProducts.filter(function (p) { return checkedCats.includes(p.category); });

    /* Greedy algorithm — pick best value (highest rating per rupee) within budget */
    const scored = eligible.map(function (p) {
      return { product: p, score: parseFloat(p.rating) / p.price };
    }).sort(function (a, b) { return b.score - a.score; });

    let remaining = budget;
    const basket = [];
    const used = new Set();

    for (let i = 0; i < scored.length && remaining > 0; i++) {
      const p = scored[i].product;
      if (!used.has(p.name) && p.price <= remaining) {
        basket.push(p);
        remaining -= p.price;
        used.add(p.name);
      }
    }

    const result = document.getElementById("basketResult");
    if (!basket.length) {
      result.style.display = "block";
      result.innerHTML = '<p style="color:var(--muted);text-align:center">Hmm, budget too low for selected categories. Try Rs. 200+</p>';
      return;
    }

    const totalCost = basket.reduce(function (s, p) { return s + p.price; }, 0);
    result.style.display = "block";
    result.innerHTML = `
      <div class="basket-result-header">
        <span>🤖 AI selected <strong>${basket.length} items</strong> for Rs. ${totalCost} (saved Rs. ${budget - totalCost})</span>
        <button class="add-basket-btn" onclick="addBasketToCart()">
          <i class="fa-solid fa-cart-plus"></i> Add All to Cart
        </button>
      </div>
      <div class="basket-grid" id="basketGrid">
        ${basket.map(function (p) {
      return `<div class="basket-item">
            <img src="${typeof getProductImage === "function" ? getProductImage(p) : p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null; this.src='image/freshmart-logo.svg';">
            <strong>${p.name}</strong>
            <span>Rs. ${p.price}</span>
          </div>`;
    }).join("")}
      </div>`;

    window._aiBasket = basket;
  };

  window.addBasketToCart = function () {
    const basket = window._aiBasket || [];
    basket.forEach(function (p) {
      if (typeof addToCart === "function") addToCart(p.name);
    });
    toast("Basket Added! 🛒", basket.length + " items added to your cart.", "success");
    if (typeof loadRecommender === "function") loadRecommender();
  };

  /* ============================================================
     FEATURE 7 — AI "TRENDING NOW" LIVE FEED
     Simulates a live popularity ticker with animated updates
     ============================================================ */
  function injectTrendingSection() {
    const heroSection = document.querySelector(".feature-strip");
    if (!heroSection) return;

    const section = document.createElement("section");
    section.className = "container mt-4";
    section.id = "trending-section";
    section.innerHTML = `
      <div class="trending-strip">
        <div class="trending-label">
          <span class="ai-pill" style="margin:0"><i class="fa-solid fa-fire"></i> Trending</span>
        </div>
        <div class="trending-ticker" id="trendingTicker">
          <div class="trending-track" id="trendingTrack"></div>
        </div>
      </div>`;

    heroSection.parentElement.insertBefore(section, heroSection.nextSibling);
    startTrendingFeed();
  }

  function startTrendingFeed() {
    const allProducts = typeof products !== "undefined" ? products : [];
    if (!allProducts.length) {
      setTimeout(startTrendingFeed, 800);
      return;
    }

    function pickTrending() {
      const shuffled = [...allProducts].sort(function () { return Math.random() - 0.5; });
      return shuffled.slice(0, 8);
    }

    function renderTrending(items) {
      const track = document.getElementById("trendingTrack");
      if (!track) return;
      const badges = ["🔥 Hot", "⚡ New", "💥 Deal", "🌟 Top", "❤️ Fave"];
      track.innerHTML = items.map(function (p, i) {
        const badge = badges[i % badges.length];
        return `<div class="trending-item" onclick="addToCart('${p.name}')" title="Click to add to cart">
          <img src="${typeof getProductImage === "function" ? getProductImage(p) : p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null; this.src='image/freshmart-logo.svg';">
          <div class="trending-item-info">
            <span class="trending-badge">${badge}</span>
            <strong>${p.name}</strong>
            <span>Rs. ${p.price}</span>
          </div>
        </div>`;
      }).join("");
    }

    renderTrending(pickTrending());

    /* Shuffle every 12 seconds to simulate live feed */
    setInterval(function () {
      const track = document.getElementById("trendingTrack");
      if (track) track.style.opacity = "0";
      setTimeout(function () {
        renderTrending(pickTrending());
        if (track) track.style.opacity = "1";
      }, 400);
    }, 12000);
  }

  /* ============================================================
     EXTEND AI.JS DATA for new products
     ============================================================ */
  function extendAITags() {
    if (!window.FreshAI) return;
    const extraTags = {
      "Broccoli": ["healthy", "green", "vitamin", "superfood", "diet", "low-calorie", "cancer-fighting"],
      "Capsicum": ["colorful", "vitamin-c", "crisp", "healthy", "salad", "stuffed", "diet"],
      "Cauliflower": ["healthy", "white", "light", "diet", "low-carb", "versatile"],
      "Sweet Corn": ["sweet", "kids", "snack", "bbq", "summer", "fiber", "crunchy"],
      "Green Peas": ["protein", "sweet", "freezer", "fiber", "soup", "curry", "kids"],
      "Lady Finger": ["curry", "fiber", "indian", "low-calorie", "sticky", "savory"],
      "Bitter Gourd": ["bitter", "diabetic", "healthy", "medicinal", "immunity", "indian"],
      "Radish": ["crunchy", "tangy", "salad", "diet", "detox", "low-calorie"],
      "Drumstick": ["indian", "superfood", "moringa", "curry", "immunity", "protein"],
      "Mushroom": ["umami", "protein", "savory", "pizza", "pasta", "immunity", "earthy"],
      "Watermelon": ["refreshing", "summer", "hydrating", "sweet", "light", "party", "kids"],
      "Pomegranate": ["antioxidant", "immunity", "sweet", "tart", "superfood", "heart"],
      "Pineapple": ["tropical", "sweet", "tangy", "digestive", "vitamin-c", "exotic"],
      "Strawberry": ["sweet", "romantic", "vitamin-c", "dessert", "smoothie", "kids", "antioxidant"],
      "Lemon": ["tangy", "vitamin-c", "immunity", "cooking", "detox", "refresh"],
      "Orange": ["vitamin-c", "sweet", "immunity", "breakfast", "juice", "kids"],
      "Apple": ["sweet", "crunch", "fiber", "breakfast", "kids", "healthy", "iconic"],
      "Pear": ["sweet", "soft", "fiber", "snack", "kids", "light"],
      "Custard Apple": ["sweet", "creamy", "tropical", "exotic", "dessert", "kids"],
      "Plum": ["sweet", "tangy", "antioxidant", "fiber", "summer", "snack"],
      "Curd": ["dairy", "probiotic", "cool", "indian", "breakfast", "digestion"],
      "Cream": ["dairy", "rich", "baking", "cooking", "dessert", "coffee"],
      "Ghee": ["dairy", "ayurvedic", "cooking", "indian", "rich", "traditional"],
      "Condensed Milk": ["sweet", "baking", "dessert", "kids", "rich", "coffee"],
      "Aam Panna": ["mango", "summer", "tangy", "refreshing", "indian", "cooling"],
      "Jaljeera": ["tangy", "spicy", "indian", "digestive", "summer", "refreshing"],
      "Buttermilk": ["dairy", "cooling", "indian", "summer", "digestive", "light"],
      "Orange Juice": ["vitamin-c", "breakfast", "sweet", "refreshing", "immunity", "morning"],
      "Green Tea": ["healthy", "antioxidant", "diet", "morning", "immunity", "calming"],
      "Rose Milk": ["sweet", "pink", "floral", "kids", "refreshing", "dessert"],
      "Bhujia": ["salty", "crunchy", "snack", "indian", "party", "evening"],
      "Namkeen Mix": ["salty", "crunchy", "snack", "party", "evening", "indian"],
      "Peanuts": ["protein", "healthy", "energy", "snack", "evening", "kids", "budget"],
      "Popcorn": ["light", "snack", "movie", "kids", "airy", "crunchy"],
      "Trail Mix": ["protein", "energy", "healthy", "hiking", "premium", "nuts", "superfood"],
      "Rice Cakes": ["light", "diet", "gluten-free", "snack", "low-calorie"],
      "Gulab Jamun": ["sweet", "indian", "festive", "dessert", "party", "kids", "traditional"],
      "Rasgulla": ["sweet", "soft", "bengali", "festival", "dessert", "syrupy"],
      "Halwa": ["sweet", "indian", "festival", "dessert", "traditional", "warm"],
      "Kheer": ["sweet", "creamy", "indian", "dessert", "festival", "rice"],
      "Mango Kulfi": ["sweet", "frozen", "tropical", "summer", "dessert", "kids", "premium"],
      "Brownie": ["chocolate", "sweet", "dessert", "kids", "treat", "baked", "indulgent"],
    };
    window.FreshAI.AI_TAGS = window.FreshAI.AI_TAGS || {};
    Object.assign(window.FreshAI.AI_TAGS, extraTags);
  }

  function extendAffinity() {
    if (!window.FreshAI) return;
    window.FreshAI.AFFINITY = window.FreshAI.AFFINITY || {};
    const extraAffinity = {
      "Broccoli": ["Cauliflower", "Garlic", "Cheese", "Amul Milk"],
      "Capsicum": ["Onion", "Tomato", "Paneer", "Cheese"],
      "Mushroom": ["Garlic", "Butter", "Cheese", "Paneer"],
      "Watermelon": ["Strawberry", "Orange", "Grapes", "Lemon"],
      "Strawberry": ["Cream", "Yogurt", "Condensed Milk", "Mango Kulfi"],
      "Orange": ["Orange Juice", "Lemon", "Apple", "Pomegranate"],
      "Apple": ["Pear", "Yogurt", "Curd", "Banana"],
      "Curd": ["Ghee", "Amul Milk", "Spinach", "Garlic"],
      "Ghee": ["Curd", "Butter", "Paneer", "Halwa"],
      "Gulab Jamun": ["Kheer", "Rasgulla", "Halwa", "Mango Kulfi"],
      "Peanuts": ["Trail Mix", "Popcorn", "Bhujia", "Namkeen Mix"],
      "Mango Kulfi": ["Gulab Jamun", "Mango Yogurt", "Lassi", "Strawberry"],
    };
    Object.assign(window.FreshAI.AFFINITY, extraAffinity);
  }

  function extendMealPlans() {
    if (!window.FreshAI) return;
    window.FreshAI.MEAL_PLANS = window.FreshAI.MEAL_PLANS || [];
    const extraPlans = [
      {
        id: "detox-bowl",
        emoji: "🥤",
        label: "Detox Bowl",
        tagline: "Clean, green & refreshing",
        time: "10 min",
        serves: "1",
        ingredients: ["Spinach", "Broccoli", "Cucumber", "Lemon", "Green Tea", "Beetroot"],
        steps: [
          "Blanch Broccoli and Spinach lightly",
          "Slice Beetroot thin",
          "Squeeze Lemon over everything",
          "Brew chilled Green Tea as a dressing",
          "Toss and serve in a bowl 🥤"
        ],
        color: "#059669",
        bg: "linear-gradient(135deg,#d1fae5,#a7f3d0)"
      },
      {
        id: "festive-platter",
        emoji: "🎊",
        label: "Festive Platter",
        tagline: "Made for celebrations",
        time: "20 min",
        serves: "8+",
        ingredients: ["Gulab Jamun", "Rasgulla", "Halwa", "Kheer", "Mango Kulfi", "Ghee"],
        steps: [
          "Warm Gulab Jamun and Rasgulla in syrup",
          "Serve Halwa in small bowls garnished with nuts",
          "Place Kheer cups in the centre",
          "Keep Mango Kulfi frozen until serving",
          "Drizzle Ghee on Halwa and enjoy! 🎊"
        ],
        color: "#d97706",
        bg: "linear-gradient(135deg,#fef3c7,#fde68a)"
      }
    ];
    window.FreshAI.MEAL_PLANS.push(...extraPlans);
  }

  function extendBotIntents() {
    if (!window.FreshAI) return;
    /* Monkey-patch getBotResponse to handle new queries */
    const originalGetBotResponse = window.FreshAI.getBotResponse;
    window.FreshAI.getBotResponse = function (message, products, cart) {
      const msg = message.toLowerCase();

      if (/nutrition|calorie|macro|protein.*cart|healthy.*cart/.test(msg)) {
        window.openNutritionPanel && window.openNutritionPanel();
        return { text: "📊 Opening the <strong>AI Nutrition Panel</strong> for your cart!", intent: "nutrition" };
      }
      if (/budget.*basket|smart.*basket|build.*basket|budget.*shop/.test(msg)) {
        document.getElementById("budget-basket") && document.getElementById("budget-basket").scrollIntoView({ behavior: "smooth" });
        return { text: "💰 Scroll down to use the <strong>AI Budget Basket</strong> — set your budget and I'll build the perfect cart!", intent: "budget" };
      }
      if (/trending|popular|hot.*now|what.*people.*buy/.test(msg)) {
        document.getElementById("trending-section") && document.getElementById("trending-section").scrollIntoView({ behavior: "smooth" });
        return { text: "🔥 Check the <strong>Trending Now</strong> strip just below the hero — live updated every 12 seconds!", intent: "trending" };
      }

      const result = originalGetBotResponse.call(window.FreshAI, message, products, cart);
      if (result && (result.recipe || result.intent === "recipe" || (result.text && result.text.includes("__ADD_RECIPE_CART__")))) {
        return result;
      }

      /* Enhance fallback with new product awareness */
      if (result && (result.intent === "fallback" || (result.text && result.text.includes("I'm your **FreshMart AI Assistant**")))) {
        const allProds = typeof window._allProducts !== "undefined" ? window._allProducts : products;
        const found = allProds.find(function (p) {
          return p.name.toLowerCase().includes(msg) || msg.includes(p.name.toLowerCase());
        });
        if (found) {
          return {
            text: "🛒 Found <strong>" + found.name + "</strong> — Rs. " + found.price + " ⭐ " + found.rating + '<br><button onclick="addToCart(\'' + found.name + '\');sendBotMessage(\'My cart total\')" style="margin-top:6px;padding:6px 12px;background:#0aad0a;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:700"><i class="fa-solid fa-plus"></i> Add to Cart</button>',
            intent: "product_found",
            product: found
          };
        }
      }
      return result;
    };
  }

})();
