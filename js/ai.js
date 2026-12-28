/* ============================================================
   FreshMart — AI Super Intelligence Engine (ai.js)
   Trained on 252+ products, 35+ step-by-step recipes, nutrition databases,
   health/diet guidance (Keto, Diabetic, Vegan, Low Sodium, Protein),
   freshness storage tips, order tracking & store FAQs.
   ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
     1. COMPREHENSIVE AI KNOWLEDGE REPOSITORY
     ---------------------------------------------------------- */
  
  const HEALTH_GUIDES = {
    keto: {
      title: "🥑 Keto Diet Recommended Picks",
      items: ["Avocado", "Paneer Fresh", "Butter", "Farm Fresh White Eggs", "Gouda Cheese Slice", "Cheddar Cheese Block", "Greek Yogurt Plain", "Roasted Salted Almonds", "Desi Ghee", "Zucchini"],
      advice: "Keto diets require high healthy fats and ultra-low carbs. Avoid sugary drinks and high-carb fruits like bananas."
    },
    diabetic: {
      title: "🩺 Diabetic-Friendly Low Glycemic Picks",
      items: ["Fresh Kiwi", "Blueberries", "Spinach", "Broccoli", "Bitter Gourd", "Green Bell Pepper", "Greek Yogurt Plain", "Roasted Salted Makhana", "Organic Green Tea", "Chana Jor Garam"],
      advice: "Focus on high-fiber vegetables, low-sugar berries, and lean protein to prevent blood sugar spikes."
    },
    protein: {
      title: "💪 High Protein Fitness Picks",
      items: ["Paneer Fresh", "Tofu Soy Paneer", "Farm Fresh White Eggs", "Brown Organic Eggs", "Greek Yogurt Plain", "Choco Almond Protein Bar", "Roasted Salted Peanuts", "Desi White Butter", "Amul Milk"],
      advice: "Aim for 20-30g of protein per meal for muscle recovery and metabolic strength."
    },
    vegan: {
      title: "🌱 100% Plant-Based Vegan Picks",
      items: ["Tofu Soy Paneer", "Almond Milk Unsweetened", "Oat Milk Barista", "Soy Milk Original", "Avocado", "Healthy Trail Mix", "Broccoli", "Spinach", "Organic Rice Cakes"],
      advice: "Plant-based milks and leafy greens give clean energy without animal dairy!"
    },
    detox: {
      title: "🍃 Detox & Immunity Booster Picks",
      items: ["Beetroot", "Carrot", "Tender Coconut Water", "Lemon", "Ginger", "Organic Green Tea", "Aam Panna", "Fresh Whole Coconut", "Cranberry"],
      advice: "Hydrate deeply and consume antioxidant-rich roots & citrus fruits every morning."
    }
  };

  const FRESHNESS_TIPS = {
    coriander: "Trim the stems of coriander or mint, place them upright in a jar with 1 inch of cold water, and cover loosely with a plastic bag in the fridge. Lasts up to 2 weeks!",
    paneer: "Submerge leftover paneer in a bowl of fresh water in the fridge and change the water daily to keep it super soft.",
    avocado: "To ripen an avocado fast, place it inside a brown paper bag with a ripe banana for 24-36 hours.",
    banana: "Wrap the crown/stem of a banana bunch with aluminum foil or cling wrap to slow down ethylene gas release.",
    lemon: "Store lemons in a sealed container filled with cold water in the refrigerator to keep them juicy for up to a month!",
    potato: "Keep potatoes in a cool, dark, well-ventilated drawer away from onions (onions release gases that make potatoes sprout)."
  };

  const STORE_FAQS = {
    delivery: "🚀 **FreshMart Express Delivery**: We deliver fresh groceries in **30 minutes or less** right to your doorstep!",
    shipping: "🎉 **Free Delivery**: Express delivery is 100% FREE on all orders above **Rs. 499**! (Standard delivery is Rs. 30).",
    return: "🔄 **Instant Doorstep Return**: If any fruit or vegetable is not 100% fresh, our delivery agent will replace it instantly or credit your account.",
    payment: "💳 **Payment Methods**: We accept UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Net Banking, and Cash on Delivery (COD).",
    tracking: "📦 **Live Order Tracking**: You can follow your delivery partner in real-time on our [Tracking Page](tracking.html)!"
  };

  const CATEGORY_ALIASES = {
    fruit: ["fruit", "fruits", "fresh fruit", "fresh fruits", "fruit items"],
    vegetable: ["vegetable", "vegetables", "veggie", "veggies", "greens"],
    dairy: ["dairy", "milk", "paneer", "cheese", "curd", "eggs"],
    drinks: ["drink", "drinks", "cold drink", "cold drinks", "beverage", "beverages", "juice", "juices"],
    snack: ["snack", "snacks", "chips", "namkeen", "crisps"],
    dessert: ["dessert", "desserts", "sweet", "sweets", "ice cream", "icecream", "mithai"]
  };

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^\w\s]/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ----------------------------------------------------------
     FUZZY & TYPO-TOLERANT MATCHING ENGINE (Levenshtein + Token Overlap)
     ---------------------------------------------------------- */
  function levenshteinDistance(a, b) {
    if (!a || !b) return (a || b).length;
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(
            dp[i - 1][j],     // deletion
            dp[i][j - 1],     // insertion
            dp[i - 1][j - 1]  // substitution
          );
        }
      }
    }
    return dp[m][n];
  }

  // Calculate similarity between 0.0 (no match) and 1.0 (exact match)
  function stringSimilarity(s1, s2) {
    if (!s1 || !s2) return 0;
    const longer = s1.length >= s2.length ? s1 : s2;
    const shorter = s1.length < s2.length ? s1 : s2;
    if (longer.length === 0) return 1.0;
    const dist = levenshteinDistance(longer, shorter);
    return (longer.length - dist) / longer.length;
  }

  // Common phonetics & grocery query synonyms / typo normalizer
  const COMMON_GROCERY_TYPOS = {
    "aple": "apple", "appl": "apple", "appls": "apple", "applee": "apple",
    "bana": "banana", "banna": "banana", "bnana": "banana", "banan": "banana",
    "potat": "potato", "potaot": "potato", "patato": "potato", "aloo": "potato",
    "tomat": "tomato", "tamatar": "tomato", "tomata": "tomato", "tomatos": "tomato",
    "onion": "onion", "pyaz": "onion", "oinon": "onion", "onoin": "onion",
    "mang": "mango", "mngo": "mango", "aam": "mango", "mangoe": "mango",
    "mil": "milk", "mlk": "milk", "doodh": "milk", "milkk": "milk",
    "paner": "paneer", "panir": "paneer", "panner": "paneer", "paneerr": "paneer",
    "chees": "cheese", "cheez": "cheese", "chz": "cheese",
    "buttr": "butter", "makhan": "butter", "buter": "butter",
    "cur": "curd", "dahi": "curd", "yougurt": "yogurt", "yoghurt": "yogurt",
    "chick": "chicken", "chi": "chips", "drin": "drink", "drnk": "drink",
    "coke": "coca cola", "cola": "coca cola", "pespi": "pepsi", "pepsi": "pepsi",
    "palak": "palak paneer", "biryani": "veg biryani", "lassi": "mango lassi"
  };

  function sanitizeFuzzyQuery(raw) {
    const tokens = normalizeText(raw).split(" ").filter(Boolean);
    const correctedTokens = tokens.map(tok => COMMON_GROCERY_TYPOS[tok] || tok);
    return correctedTokens.join(" ");
  }

  // Advanced fuzzy scorer for grocery items
  function scoreProductMatch(productName, productCat, userQuery) {
    const qClean = normalizeText(userQuery);
    const qCorrected = sanitizeFuzzyQuery(userQuery);
    const pClean = normalizeText(productName);
    const cClean = normalizeText(productCat || "");

    if (pClean === qClean || pClean === qCorrected) return 100;
    if (pClean.startsWith(qClean) || pClean.startsWith(qCorrected)) return 85;
    if (pClean.includes(qClean) || pClean.includes(qCorrected)) return 70;
    if (qClean.includes(pClean) || qCorrected.includes(pClean)) return 65;

    // Token based overlap
    const pTokens = pClean.split(" ");
    const qTokens = qCorrected.split(" ");
    let tokenScore = 0;
    for (const qTok of qTokens) {
      if (qTok.length <= 1) continue;
      for (const pTok of pTokens) {
        if (pTok === qTok) {
          tokenScore += 30;
        } else if (pTok.includes(qTok) || qTok.includes(pTok)) {
          tokenScore += 20;
        } else {
          // Levenshtein fuzzy on tokens
          const sim = stringSimilarity(pTok, qTok);
          if (sim >= 0.70) {
            tokenScore += Math.round(sim * 25);
          }
        }
      }
    }

    // Category boost if user typed category
    if (cClean && (qClean.includes(cClean) || cClean.includes(qClean))) {
      tokenScore += 15;
    }

    // Overall similarity check for whole string
    const overallSim = Math.max(stringSimilarity(pClean, qClean), stringSimilarity(pClean, qCorrected));
    if (overallSim >= 0.65) {
      tokenScore = Math.max(tokenScore, Math.round(overallSim * 45));
    }

    return tokenScore;
  }

  function getProductCategoryLabel(category) {
    return ({
      fruit: "Fruits",
      vegetable: "Vegetables",
      dairy: "Dairy & Eggs",
      drinks: "Cold Drinks",
      snack: "Snacks",
      dessert: "Desserts"
    })[category] || category;
  }

  function findProductsByCategory(query, allProducts) {
    const q = normalizeText(query);
    const matchedCategory = Object.keys(CATEGORY_ALIASES).find((category) =>
      CATEGORY_ALIASES[category].some((alias) => q.includes(alias) || alias.includes(q))
    );

    if (!matchedCategory) return [];
    return allProducts.filter((product) => product.category === matchedCategory);
  }

  function buildProductCardHtml(p, uniqueCardId) {
    if (!p) return "";
    const cardId = uniqueCardId || ("pcard_" + Math.random().toString(36).substring(2, 9));
    const safeName = (p.name || "").replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const imgUrl = p.image || "image/freshmart-logo.svg";
    const unitText = p.unit ? `<span class="text-muted" style="font-size:0.72rem;">${p.unit}</span>` : "";
    const offerBadge = p.offer ? `<span class="badge bg-warning text-dark py-0 px-2 rounded-pill" style="font-size:0.65rem;">${p.offer}</span>` : "";

    return `
      <div class="freshbot-prod-card d-flex align-items-center p-2 mb-2 gap-2" id="${cardId}">
        <div class="freshbot-prod-img-box">
          <img src="${imgUrl}" alt="${safeName}" onerror="this.onerror=null;this.src='image/freshmart-logo.svg';">
        </div>
        <div class="flex-grow-1 overflow-hidden">
          <div class="d-flex align-items-center justify-content-between gap-1 mb-1">
            <h6 class="fw-bold mb-0 text-dark text-truncate" style="font-size: 0.85rem;" title="${safeName}">${p.name}</h6>
            ${offerBadge}
          </div>
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="fw-bold text-success" style="font-size: 0.88rem;">Rs. ${p.price}</span>
            ${p.oldPrice ? `<del class="text-muted" style="font-size: 0.72rem;">Rs. ${p.oldPrice}</del>` : ""}
            ${unitText}
          </div>
          <div class="d-flex align-items-center justify-content-between gap-2 mt-1">
            <div class="freshbot-qty-control">
              <button class="freshbot-qty-btn" type="button" onclick="FreshAI.adjustChatQty('${cardId}', -1)" title="Decrease quantity">−</button>
              <span class="freshbot-qty-val" id="${cardId}_qty">1</span>
              <button class="freshbot-qty-btn" type="button" onclick="FreshAI.adjustChatQty('${cardId}', 1)" title="Increase quantity">+</button>
            </div>
            <button class="btn btn-sm btn-success freshbot-add-btn shadow-sm" type="button" onclick="FreshAI.addChatProductToCart('${safeName}', '${cardId}')">
              <i class="fa-solid fa-cart-plus me-1"></i> Add
            </button>
          </div>
        </div>
      </div>`;
  }

  function buildProductDirectoryResponse(query, allProducts) {
    const categoryProducts = findProductsByCategory(query, allProducts);
    if (!categoryProducts.length) return null;

    const preview = categoryProducts.slice(0, 3);
    const label = getProductCategoryLabel(preview[0].category);

    let html = `🛒 I found <strong>${categoryProducts.length} ${label.toLowerCase()}</strong> for <em>${escapeHtml(query)}</em>:<br><div class="mt-2">`;
    preview.forEach((p, idx) => {
      html += buildProductCardHtml(p, `cat_${p.name.replace(/[^a-zA-Z0-9]/g, "")}_${idx}`);
    });
    html += `</div>`;

    if (categoryProducts.length > preview.length) {
      html += `<small class="text-muted d-block mt-1">Showing top ${preview.length}. Type product name or "more ${label.toLowerCase()}" to view more.</small>`;
    }

    return {
      text: html,
      products: categoryProducts
    };
  }

  /* ----------------------------------------------------------
     2. INTENT CLASSIFICATION & NATURAL LANGUAGE PROCESSOR
     ---------------------------------------------------------- */

  function getBotResponse(userMsg, allProducts = [], cart = []) {
    const rawMsg = String(userMsg || "").trim();
    const q = normalizeText(userMsg);
    if (!q) {
      return { text: "😊 I didn't catch that. Try asking for a recipe (e.g., 'Palak Paneer recipe') or grocery items!" };
    }

    /* A. Greetings */
    if (/^(hi|hello|hey|greetings|good morning|good evening|good afternoon|wassup|namaste|yo|hola)\b/.test(q)) {
      return {
        text: `👋 Hello! Welcome to **FreshMart AI**! 🥬 How can I help you today?<br><br>
        <strong>Try asking:</strong><br>
        • 🍲 <em>"How to make Palak Paneer?"</em><br>
        • 🛒 <em>"Add ingredients for Mango Lassi to cart"</em><br>
        • 🥑 <em>"Keto diet picks"</em> or <em>"Diabetic friendly foods"</em><br>
        • 📦 <em>"Track my order"</em> or <em>"Delivery time"</em>`
      };
    }

    /* B. Clear Cart intent */
    if (/clear (my )?cart|empty (my )?cart|remove all items/i.test(q)) {
      return { text: "__CLEAR_CART__" };
    }

    /* C. Check Cart Status */
    if (/(my cart|what('s| is) in my cart|cart total|show (my )?cart|view cart)/i.test(q)) {
      const currentCart = (typeof cart !== "undefined" && Array.isArray(cart)) ? cart : (JSON.parse(localStorage.getItem("freshmartCart") || "[]"));
      if (!currentCart || currentCart.length === 0) {
        return {
          text: `🛒 Your cart is currently empty! Add some fresh fruits, veggies, or try searching for a recipe like <em>"Palak Paneer"</em> to add ingredients instantly!`
        };
      }
      const totalItems = currentCart.reduce((sum, item) => sum + (item.quantity || 1), 0);
      const subtotal = currentCart.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1), 0);
      const itemsList = currentCart.slice(0, 5).map(it => `• <strong>${escapeHtml(it.name)}</strong> × ${it.quantity || 1} (Rs. ${(Number(it.price) || 0) * (it.quantity || 1)})`).join("<br>");
      return {
        text: `🛒 <strong>Your FreshMart Cart</strong> (${totalItems} items):<br>${itemsList}` +
          (currentCart.length > 5 ? `<br><em>...and ${currentCart.length - 5} more items</em>` : "") +
          `<br><br><strong>Subtotal: Rs. ${subtotal}</strong>` +
          `<br><button class="btn btn-sm btn-success mt-2 rounded-pill" onclick="typeof openCart === 'function' ? openCart() : (document.getElementById('cartBtn') && document.getElementById('cartBtn').click())"><i class="fa-solid fa-bag-shopping me-1"></i> Open Cart & Checkout</button>`
      };
    }

    /* D. Direct Recipe Ingredients Add to Cart (e.g. "add ingredients for palak paneer to cart" or "add all items in cart") */
    if (/^(add|buy|get|put)\s+(all\s+)?(in\s+cart|to\s+cart|items|ingredients|products)/i.test(q) || /^add\s+all\b/i.test(q)) {
      let targetTerm = q.replace(/^(add|buy|get|put)\s+(all\s+)?(items|ingredients|products|stuff)?\s*(for|of)?\s*/i, '').replace(/\s*(to|in|into)\s+(cart|my\s+cart).*$/i, '').trim();

      if (targetTerm.includes("vegetable") || targetTerm.includes("veggie")) {
        const vegItems = allProducts.filter(p => p.category === "vegetable").slice(0, 5);
        const encoded = encodeURIComponent(JSON.stringify(vegItems.map(p => p.name)));
        setTimeout(() => addAllProductsToCart(encoded), 50);
        return { text: `🥦 Adding all <strong>${vegItems.length} fresh vegetables</strong> directly to your cart!` };
      }
      if (targetTerm.includes("fruit")) {
        const fruitItems = allProducts.filter(p => p.category === "fruit").slice(0, 5);
        const encoded = encodeURIComponent(JSON.stringify(fruitItems.map(p => p.name)));
        setTimeout(() => addAllProductsToCart(encoded), 50);
        return { text: `🍎 Adding all <strong>${fruitItems.length} fresh fruits</strong> directly to your cart!` };
      }
      if (targetTerm.includes("dairy") || targetTerm.includes("milk")) {
        const dairyItems = allProducts.filter(p => p.category === "dairy").slice(0, 4);
        const encoded = encodeURIComponent(JSON.stringify(dairyItems.map(p => p.name)));
        setTimeout(() => addAllProductsToCart(encoded), 50);
        return { text: `🥛 Adding all <strong>${dairyItems.length} dairy essentials</strong> directly to your cart!` };
      }
      if (typeof RECIPES !== "undefined" && Array.isArray(RECIPES)) {
        const recipeMatch = RECIPES.find(r => normalizeText(r.title).includes(targetTerm) || targetTerm.includes(normalizeText(r.title)) || normalizeText(r.id.replace(/-/g, ' ')).includes(targetTerm));
        if (recipeMatch) {
          setTimeout(() => addRecipeToCart(recipeMatch.id), 50);
          return { text: `👨‍🍳 Adding all ${recipeMatch.ingredients?.length || 0} ingredients for <strong>${escapeHtml(recipeMatch.title)}</strong> directly to your cart!` };
        }
      }
      const matched = allProducts.filter(p => normalizeText(p.name).includes(targetTerm)).slice(0, 5);
      if (matched.length > 0) {
        const encoded = encodeURIComponent(JSON.stringify(matched.map(p => p.name)));
        setTimeout(() => addAllProductsToCart(encoded), 50);
        return { text: `🛒 Adding all matching <strong>${matched.length} items</strong> for "${escapeHtml(targetTerm)}" to your cart!` };
      }
      const topItems = allProducts.slice(0, 4);
      const encoded = encodeURIComponent(JSON.stringify(topItems.map(p => p.name)));
      setTimeout(() => addAllProductsToCart(encoded), 50);
      return { text: `🛒 Adding <strong>${topItems.length} fresh essentials</strong> to your cart!` };
    }

    const addRecipeCartMatch = q.match(/(add|buy|get|put)\s+(all\s+)?(ingredients|items|stuff)\s+(for|of)\s+(.+?)(\s+(to|in)\s+cart)?$/i)
      || q.match(/(add|buy|get|put)\s+(recipe\s+)?(.+?)\s+(ingredients|items)\s*(to|in)?\s*(cart)?$/i);

    if (addRecipeCartMatch && typeof RECIPES !== "undefined" && Array.isArray(RECIPES)) {
      const recipeQuery = normalizeText(addRecipeCartMatch[5] || addRecipeCartMatch[3]);
      const matched = RECIPES.find(r => {
        const titleNorm = normalizeText(r.title);
        const idNorm = normalizeText(r.id.replace(/-/g, " "));
        return titleNorm.includes(recipeQuery) || recipeQuery.includes(titleNorm) || idNorm.includes(recipeQuery) || recipeQuery.includes(idNorm);
      });
      if (matched) {
        return { text: `__ADD_RECIPE_CART__:${matched.id}`, recipe: matched };
      }
    }

    /* E. Explicit Recipe Search Intent */
    const isRecipeIntent = /recipe|how to make|how to cook|dish|prepare|ingredients for|cook|culinary/i.test(q);
    if (isRecipeIntent && typeof RECIPES !== "undefined" && Array.isArray(RECIPES)) {
      const cleanRecipeQuery = q
        .replace(/recipe(s)?|how to make|how to cook|dish|prepare|ingredients for|cook|can you show me|give me|show me|tell me how to/gi, "")
        .trim();

      const recipeResults = searchRecipes(cleanRecipeQuery || q);
      if (recipeResults.length > 0) {
        return formatRecipeChatResponse(recipeResults, cleanRecipeQuery);
      }
    }

    /* Also check if user typed a known recipe name directly (e.g., "Palak paneer", "Mango lassi", "Avocado toast") */
    if (typeof RECIPES !== "undefined" && Array.isArray(RECIPES)) {
      const directRecipeMatch = RECIPES.find(r => {
        const titleNorm = normalizeText(r.title);
        const idNorm = normalizeText(r.id.replace(/-/g, " "));
        return q === titleNorm || q === idNorm || (q.length > 5 && (titleNorm.includes(q) || idNorm.includes(q)));
      });
      if (directRecipeMatch) {
        return formatRecipeChatResponse([directRecipeMatch], directRecipeMatch.title);
      }
    }

    /* F. Add Single/Multiple Product to Cart intent */
    const addMatch = q.match(/(add|buy|get|put)\s+(.+?)\s*(to cart|in cart)?$/i);
    if (addMatch && addMatch[2]) {
      const targetName = addMatch[2].replace(/to cart|in cart/gi, "").trim();
      // Avoid intercepting recipe keywords
      if (!/recipe|ingredients/i.test(targetName)) {
        const match = allProducts.find(p => {
          const pName = normalizeText(p.name);
          const tName = normalizeText(targetName);
          return pName === tName || pName.includes(tName) || tName.includes(pName);
        });
        if (match) {
          return { text: `__ADD_CART__:${match.name}`, product: match };
        }
      }
    }

    /* G. Store Policies & FAQs */
    if (/delivery|speed|express|fast/i.test(q) && /time|how long|minutes|hour/i.test(q)) return { text: STORE_FAQS.delivery };
    if (/free delivery|shipping cost|delivery charge|delivery fee/i.test(q)) return { text: STORE_FAQS.shipping };
    if (/return|replace|refund|damaged|spoiled|bad quality/i.test(q)) return { text: STORE_FAQS.return };
    if (/pay|payment|cod|cash on delivery|upi|gpay|card|credit/i.test(q)) return { text: STORE_FAQS.payment };
    if (/track|order status|where is my order|rider|live map/i.test(q)) return { text: STORE_FAQS.tracking };

    /* H. Health & Dietary Queries */
    if (/keto|low carb/i.test(q)) return buildHealthResponse(HEALTH_GUIDES.keto, allProducts);
    if (/diabetic|diabetes|sugar free|low sugar|glycemic/i.test(q)) return buildHealthResponse(HEALTH_GUIDES.diabetic, allProducts);
    if (/protein|gym|workout|muscle|bodybuilding/i.test(q)) return buildHealthResponse(HEALTH_GUIDES.protein, allProducts);
    if (/vegan|plant based/i.test(q)) return buildHealthResponse(HEALTH_GUIDES.vegan, allProducts);
    if (/detox|weight loss|immunity|cleanse|glow/i.test(q)) return buildHealthResponse(HEALTH_GUIDES.detox, allProducts);

    /* I. Storage & Freshness Tips */
    for (let key in FRESHNESS_TIPS) {
      if (q.includes(key)) {
        return { text: `💡 **Freshness Tip for ${key.toUpperCase()}**:<br>${FRESHNESS_TIPS[key]}` };
      }
    }

    /* J. Offers & Discounts */
    if (/offer|discount|deal|cheap|sale|save/i.test(q)) {
      const deals = allProducts.filter(p => p.offer || p.oldPrice).slice(0, 3);
      if (deals.length) {
        let html = `🔥 <strong>Today's Hot Deals on FreshMart</strong>:<br><div class="mt-2">`;
        deals.forEach((p, idx) => {
          html += buildProductCardHtml(p, `deal_${idx}`);
        });
        html += `</div>`;
        return { text: html, products: deals };
      }
    }

    /* K. Browse Directory by Category */
    const directoryResponse = buildProductDirectoryResponse(q, allProducts);
    if (directoryResponse) return directoryResponse;

    /* L. High-Precision Fuzzy Product Search (Typo & Phonetic Tolerant) */
    const scoredProducts = allProducts.map(p => ({
      product: p,
      score: scoreProductMatch(p.name, p.category, q)
    })).filter(item => item.score >= 25);

    scoredProducts.sort((a, b) => b.score - a.score);

    if (scoredProducts.length > 0) {
      const topMatches = scoredProducts.slice(0, 4).map(item => item.product);
      const isTypoCorrection = !allProducts.some(p => normalizeText(p.name) === normalizeText(rawMsg));
      const topName = topMatches[0].name;

      let typoNotice = "";
      if (isTypoCorrection) {
        typoNotice = `<small class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-1 mb-2 d-inline-flex align-items-center gap-1">
          <i class="fa-solid fa-wand-magic-sparkles"></i> Showing results for: <strong>${escapeHtml(topName)}</strong>
        </small><br>`;
      }

      const namesJson = encodeURIComponent(JSON.stringify(topMatches.map(p => p.name)));
      let addAllBtn = `
        <div class="d-flex align-items-center justify-content-between p-2 mb-2 bg-success-subtle border border-success-subtle rounded-3">
          <span class="small fw-bold text-success"><i class="fa-solid fa-bolt me-1"></i> Add all ${topMatches.length} items:</span>
          <button class="btn btn-sm btn-success rounded-pill fw-bold shadow-sm" type="button" onclick="FreshAI.addAllProductsToCart('${namesJson}')">
            <i class="fa-solid fa-cart-plus me-1"></i> Add All to Cart
          </button>
        </div>`;

      let recipeHtml = "";
      const relatedRecipes = searchRecipes(q);
      if (relatedRecipes && relatedRecipes.length > 0) {
        const topR = relatedRecipes[0];
        recipeHtml = `
          <div class="mt-2 p-2 bg-light border border-success-subtle rounded-3">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="small fw-bold text-dark"><i class="fa-solid fa-utensils text-success me-1"></i> Recipe: <strong>${escapeHtml(topR.title)}</strong></span>
            </div>
            <button class="btn btn-xs btn-outline-success rounded-pill fw-bold" type="button" onclick="FreshAI.addRecipeToCart('${topR.id}')">
              <i class="fa-solid fa-cart-plus me-1"></i> Add All (${topR.ingredients ? topR.ingredients.length : 0}) Recipe Ingredients
            </button>
          </div>`;
      }

      let html = `${typoNotice}🛒 I found <strong>${scoredProducts.length} item${scoredProducts.length > 1 ? 's' : ''}</strong> matching <em>"${escapeHtml(rawMsg)}"</em>:<br>${addAllBtn}<div class="mt-2">`;
      topMatches.forEach((p, idx) => {
        html += buildProductCardHtml(p, `fuzzy_${idx}`);
      });
      html += `</div>${recipeHtml}`;
      return {
        text: html,
        products: topMatches
      };
    }

    /* M. General Recipe Fallback if word 'cook' or ingredients mentioned */
    if (/cook|bake|dish|dinner|lunch|breakfast|snack recipe/i.test(q) && typeof RECIPES !== "undefined") {
      const top3 = RECIPES.slice(0, 3);
      return {
        text: `👩‍🍳 We have **50+ step-by-step recipes**! Here are some popular dishes you can cook:<br><br>` +
          top3.map(r => `• <strong>${r.emoji || "🍲"} ${r.title}</strong> (${r.prepTime}) <button class="btn btn-xs btn-outline-success py-0 px-2 rounded-pill ms-1" onclick="window.FreshAI.addRecipeToCart('${r.id}')">+ Add Ingredients</button>`).join("<br>") +
          `<br><br><small>Ask for specific recipes like <em>"Palak Paneer"</em>, <em>"Mango Lassi"</em>, or <em>"Veg Biryani"</em>!</small>`
      };
    }

    /* N. Intelligent Fallback Answer with Did-You-Mean Recommendations */
    const popularPicks = allProducts.slice(0, 3);
    let fallbackHtml = `🤖 I searched 1,300+ groceries & 50+ chef recipes for <em>"${escapeHtml(rawMsg)}"</em>.<br><br>
    <strong>Popular items you might be looking for:</strong><br><div class="mt-2">`;
    popularPicks.forEach((p, idx) => {
      fallbackHtml += buildProductCardHtml(p, `fallback_${idx}`);
    });
    fallbackHtml += `</div>
    <small class="text-muted d-block mt-2">💡 <em>Tip: You can search anytime even with typos (e.g. "bana", "aple", "paner", "mil")!</em></small>`;

    return {
      text: fallbackHtml
    };
  }

  /* ----------------------------------------------------------
     3. RECIPE SEARCH & MULTI-INGREDIENT CART INTEGRATION
     ---------------------------------------------------------- */

  function searchRecipes(keyword) {
    if (typeof RECIPES === "undefined" || !Array.isArray(RECIPES)) return [];
    const kw = normalizeText(keyword);
    const kwCorrected = sanitizeFuzzyQuery(keyword);
    if (!kw) return RECIPES.slice(0, 3);

    // Score based matching with fuzzy tolerance
    const scored = RECIPES.map(r => {
      let score = 0;
      const title = normalizeText(r.title);
      const id = normalizeText(r.id.replace(/-/g, " "));
      const category = normalizeText(r.category || "");
      const diet = Array.isArray(r.diet) ? r.diet.map(d => normalizeText(d)).join(" ") : "";

      if (title === kw || id === kw || title === kwCorrected) score += 100;
      else if (title.includes(kw) || title.includes(kwCorrected)) score += 60;
      else if (id.includes(kw) || id.includes(kwCorrected)) score += 50;
      else if (category.includes(kw) || category.includes(kwCorrected)) score += 30;
      else if (diet.includes(kw)) score += 20;

      // Fuzzy check title
      const titleSim = Math.max(stringSimilarity(title, kw), stringSimilarity(title, kwCorrected));
      if (titleSim >= 0.65) {
        score += Math.round(titleSim * 45);
      }

      // Check ingredient matches with fuzzy
      if (Array.isArray(r.ingredients)) {
        for (const ing of r.ingredients) {
          const ingNorm = normalizeText(ing.name);
          if (ingNorm.includes(kw) || ingNorm.includes(kwCorrected) || kw.includes(ingNorm)) {
            score += 35;
            break;
          } else {
            const ingSim = Math.max(stringSimilarity(ingNorm, kw), stringSimilarity(ingNorm, kwCorrected));
            if (ingSim >= 0.70) {
              score += 25;
              break;
            }
          }
        }
      }
      return { recipe: r, score };
    });

    return scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score).map(s => s.recipe);
  }

  function formatRecipeChatResponse(matchedRecipes, query) {
    const primary = matchedRecipes[0];
    const ingredients = primary.ingredients || [];
    const ingCount = ingredients.length;
    const currentCart = (typeof cart !== "undefined" && Array.isArray(cart))
      ? cart
      : (JSON.parse(localStorage.getItem("freshmartCart") || "[]"));

    const cartNames = currentCart.map(c => normalizeText(c.name));

    let inCartCount = 0;
    const ingChips = ingredients.map(ing => {
      const ingName = ing.productId || ing.name;
      const alreadyInCart = cartNames.some(cName => cName.includes(normalizeText(ingName)) || normalizeText(ingName).includes(cName));
      if (alreadyInCart) inCartCount++;
      return `<span class="freshbot-ing-chip ${alreadyInCart ? 'in-cart' : ''}" title="${alreadyInCart ? 'Already in cart' : 'Click to add individually'}" onclick="FreshAI.addChatProductToCart('${ingName.replace(/'/g, "\\'")}')">${alreadyInCart ? '✓ ' : '+ '}${escapeHtml(ing.name)} <small class="text-muted">(${ing.qty || '1 unit'})</small></span>`;
    }).join(" ");

    const missingCount = ingCount - inCartCount;
    const recipeCardId = "recipe_" + primary.id.replace(/[^a-zA-Z0-9]/g, "");
    const stepsId = recipeCardId + "_steps";

    let stepsHtml = "";
    if (Array.isArray(primary.steps) && primary.steps.length > 0) {
      stepsHtml = `
        <div id="${stepsId}" class="freshbot-steps-collapse mt-2" style="display:none;">
          <strong class="text-success d-block mb-1"><i class="fa-solid fa-list-ol me-1"></i> Cooking Instructions:</strong>
          <ol class="ps-3 mb-0" style="line-height:1.4;">
            ${primary.steps.map(s => `<li class="mb-1">${escapeHtml(s)}</li>`).join("")}
          </ol>
          ${primary.tip ? `<div class="mt-2 text-warning-emphasis bg-warning-subtle p-2 rounded-2" style="font-size:0.73rem;"><strong>💡 Chef's Secret:</strong> ${escapeHtml(primary.tip)}</div>` : ''}
        </div>`;
    }

    let html = `
      <div class="freshbot-recipe-card mb-2" id="${recipeCardId}">
        <div class="freshbot-recipe-banner">
          <img src="${primary.image}" alt="${escapeHtml(primary.title)}" onerror="this.onerror=null;this.src='image/freshmart-logo.svg';">
          <div class="freshbot-recipe-badge bg-dark bg-opacity-75 text-white">
            ${primary.difficulty || "Easy"} • ${primary.category ? primary.category.toUpperCase() : "RECIPE"}
          </div>
          <div class="freshbot-recipe-overlay">
            <h6 class="fw-bold mb-0 text-white d-flex align-items-center gap-1" style="font-size: 0.95rem;">
              <span>${primary.emoji || "👩‍🍳"}</span> ${escapeHtml(primary.title)}
            </h6>
          </div>
        </div>
        <div class="p-2">
          <div class="d-flex align-items-center justify-content-between text-muted small mb-2" style="font-size: 0.74rem;">
            <span><i class="fa-regular fa-clock me-1 text-success"></i>${primary.prepTime || "15 min"}</span>
            <span><i class="fa-solid fa-fire-flame-curved me-1 text-danger"></i>${primary.calories || 250} Cal</span>
            <span><i class="fa-solid fa-users me-1 text-primary"></i>Serves ${primary.servings || "2-3"}</span>
          </div>

          <div class="mb-2">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <strong style="font-size:0.75rem; color:#475569;">Ingredients (${ingCount}):</strong>
              <small class="text-success fw-bold" style="font-size:0.72rem;">${inCartCount > 0 ? `${inCartCount}/${ingCount} in cart` : "Ready to cook"}</small>
            </div>
            <div class="d-flex flex-wrap gap-1">
              ${ingChips}
            </div>
          </div>

          <div class="d-flex flex-wrap gap-1 mt-2">
            <button class="btn btn-sm btn-success rounded-pill fw-bold py-1 px-3" onclick="window.FreshAI.addRecipeToCart('${primary.id}')" title="Add ingredients to cart">
              <i class="fa-solid fa-cart-plus me-1"></i> ${missingCount === 0 ? "Re-add All Ingredients" : `Add Missing (${missingCount}) to Cart`}
            </button>
            <button class="btn btn-sm btn-outline-secondary rounded-pill py-1 px-2" onclick="FreshAI.toggleSteps('${stepsId}')">
              <i class="fa-solid fa-list-check me-1"></i> Steps
            </button>
          </div>

          ${stepsHtml}
        </div>
      </div>`;

    if (matchedRecipes.length > 1) {
      html += `<div class="mt-2 pt-2 border-top small text-muted"><strong>More matching dishes:</strong><br>`;
      matchedRecipes.slice(1, 4).forEach(r => {
        html += `• <strong>${r.emoji || "🍲"} ${r.title}</strong> (${r.prepTime}) <a href="javascript:void(0)" onclick="sendBotMessage('${r.title.replace(/'/g, "\\'")} recipe')" class="text-success text-decoration-none fw-bold ms-1">View Recipe</a><br>`;
      });
      html += `</div>`;
    }

    return {
      text: html,
      recipe: primary
    };
  }

  /* Public helper: Add all recipe ingredients directly to active cart */
  function addRecipeToCart(recipeId) {
    if (typeof RECIPES === "undefined" || !Array.isArray(RECIPES)) {
      alert("Recipe data not loaded yet.");
      return;
    }
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    let count = 0;
    (recipe.ingredients || []).forEach(ing => {
      const itemName = ing.productId || ing.name;
      if (typeof addToCart === "function") {
        addToCart(itemName);
        count++;
      }
    });

    const msg = `🛒 Added all <strong>${count} ingredients</strong> for <strong>${recipe.title}</strong> to your cart!`;
    if (typeof showToast === "function") {
      showToast(msg, "success");
    } else if (typeof toast === "function") {
      toast("Recipe Added", `${count} items added for ${recipe.title}`, "success");
    }

    // Also notify active FreshBot UI if open
    if (typeof appendBotMessage === "function") {
      appendBotMessage(`🎉 Added <strong>${count} ingredients</strong> for <strong>${recipe.title}</strong> to your cart!<br><button class="btn btn-sm btn-success rounded-pill mt-2" onclick="typeof openCart === 'function' ? openCart() : (document.getElementById('cartBtn') && document.getElementById('cartBtn').click())"><i class="fa-solid fa-bag-shopping me-1"></i> View Cart & Checkout</button>`);
    }
  }

  function buildHealthResponse(guide, allProducts) {
    const matched = guide.items
      .map(name => allProducts.find(p => p.name === name))
      .filter(Boolean)
      .slice(0, 3);

    let html = `<strong>${guide.title}</strong><br><small class="text-muted">${guide.advice}</small><br><div class="mt-2">`;
    matched.forEach((p, idx) => {
      html += buildProductCardHtml(p, `hlth_${idx}`);
    });
    html += `</div>`;
    return { text: html, products: matched };
  }

  function adjustChatQty(cardId, delta) {
    const valEl = document.getElementById(`${cardId}_qty`);
    if (!valEl) return;
    let current = parseInt(valEl.textContent, 10) || 1;
    current = Math.max(1, current + delta);
    valEl.textContent = current;
  }

  function addChatProductToCart(productName, cardId) {
    let qty = 1;
    if (cardId) {
      const valEl = document.getElementById(`${cardId}_qty`);
      if (valEl) qty = parseInt(valEl.textContent, 10) || 1;
    }

    if (typeof addToCart === "function") {
      for (let i = 0; i < qty; i++) {
        addToCart(productName);
      }
    }

    if (typeof appendBotMessage === "function") {
      appendBotMessage(`🛒 Added <strong>${qty}× ${escapeHtml(productName)}</strong> to your cart! <button class="btn btn-xs btn-outline-success rounded-pill ms-2 py-0 px-2" onclick="typeof openCart === 'function' ? openCart() : (document.getElementById('cartBtn') && document.getElementById('cartBtn').click())">Open Cart</button>`);
    }
  }

  function addAllProductsToCart(productNamesEncoded) {
    if (!productNamesEncoded) return;
    try {
      const names = JSON.parse(decodeURIComponent(productNamesEncoded));
      let count = 0;
      names.forEach(name => {
        if (typeof addToCart === "function") {
          addToCart(name);
          count++;
        }
      });
      const msg = `🛒 Added all <strong>${count} items</strong> to your cart!`;
      if (typeof showToast === "function") showToast(msg, "success");
      if (typeof appendBotMessage === "function") {
        appendBotMessage(`🎉 Added all <strong>${count} items</strong> to your cart!<br><button class="btn btn-sm btn-success rounded-pill mt-2" onclick="typeof openCart === 'function' ? openCart() : (document.getElementById('cartBtn') && document.getElementById('cartBtn').click())"><i class="fa-solid fa-bag-shopping me-1"></i> View Cart & Checkout</button>`);
      }
    } catch (e) {
      console.error(e);
    }
  }

  function toggleSteps(stepsId) {
    const el = document.getElementById(stepsId);
    if (!el) return;
    el.style.display = (el.style.display === "none" || !el.style.display) ? "block" : "none";
  }

  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Expose FreshAI engine globally */
  window.FreshAI = {
    getBotResponse: getBotResponse,
    searchRecipes: searchRecipes,
    addRecipeToCart: addRecipeToCart,
    addAllProductsToCart: addAllProductsToCart,
    adjustChatQty: adjustChatQty,
    addChatProductToCart: addChatProductToCart,
    toggleSteps: toggleSteps,
    buildProductCardHtml: buildProductCardHtml,
    scoreProductMatch: scoreProductMatch,
    stringSimilarity: stringSimilarity,
    sanitizeFuzzyQuery: sanitizeFuzzyQuery,
    AI_TAGS: {},
    AFFINITY: {},
    MEAL_PLANS: []
  };

})();
