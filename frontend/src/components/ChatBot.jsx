import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Bot, X, Send, Sparkles, Volume2, VolumeX, Mic, MicOff, 
  ShoppingBag, Utensils, CheckCircle2, Plus, Minus, ChevronDown, 
  ChevronUp, RotateCcw, Clock, Flame, Users, ArrowRight,
  TrendingDown, Star, Award, ShieldCheck, HeartPulse, Scale,
  Layers, Zap, Check, ArrowRightCircle, Maximize2, Minimize2,
  Search, CheckCheck, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { ALL_FRESHMART_PRODUCTS } from '../data/allProducts';
import { RECIPES, RECIPE_IMAGE_OVERRIDES } from '../data/allRecipes';
import { assetUrl } from '../config/runtime';

// Curated Decision Bundles & Smart Baskets with 1-Click Buy
const SMART_BASKETS = [
  {
    id: 'weekly-essentials',
    title: 'Weekly Kitchen Essentials',
    tag: 'Best Value • Save 18%',
    description: 'Fresh milk, farm onions, juicy tomatoes, and farm-fresh spinach for quick daily meals.',
    budget: 'Under ₹250',
    itemNames: ['A2 Desi Gir Cow Milk', 'Onion', 'Tomato', 'Spinach']
  },
  {
    id: 'gym-protein',
    title: 'High-Protein Fitness Pack',
    tag: 'Gym & Muscle • 32g Protein/day',
    description: 'Protein-rich paneer, farm curd, vitamin-rich spinach, and healthy butter.',
    budget: 'Under ₹350',
    itemNames: ['Paneer Fresh', 'Curd Dahi', 'Spinach', 'Butter']
  },
  {
    id: 'immunity-wellness',
    title: 'Immunity & Superfoods Basket',
    tag: '100% Organic & Antioxidants',
    description: 'Fresh ginger, garlic, ripe lemon, and fresh green veggies to supercharge immunity.',
    budget: 'Under ₹180',
    itemNames: ['Ginger', 'Garlic', 'Lemon', 'Spinach']
  }
];

function getRecipeImg(recipe) {
  if (!recipe) return assetUrl('/image/freshmart-logo.svg');
  const src = (RECIPE_IMAGE_OVERRIDES && RECIPE_IMAGE_OVERRIDES[recipe.id]) || recipe.image || '/image/freshmart-logo.svg';
  return assetUrl(src);
}

// Helper to calculate confidence & buyer decision metrics
function getDecisionDetails(product) {
  const price = Number(product.price) || 50;
  const oldPrice = Number(product.oldPrice) || Math.round(price * 1.25);
  const savings = Math.max(0, oldPrice - price);
  const savingsPercent = oldPrice > price ? Math.round((savings / oldPrice) * 100) : 15;
  const rating = product.rating ? Number(product.rating) : 4.8;
  const verifiedOrders = Math.floor((price * 17) % 650) + 120; // pseudo-realistic social proof
  
  let whyBuyTag = "Fresh Local Harvest";
  let whyBuyReason = "Picked within 18 hours from local pesticide-free farms.";
  
  if (product.category === 'dairy') {
    whyBuyTag = "Lab-Tested Pure Dairy";
    whyBuyReason = "Hormone-free, cold-chain delivered at 4°C to retain natural probiotics.";
  } else if (product.category === 'fruit') {
    whyBuyTag = "Naturally Tree-Ripened";
    whyBuyReason = "Zero artificial ripening agents (no carbide), 100% sweet and juicy.";
  } else if (product.category === 'vegetable') {
    whyBuyTag = "Farm-to-Door in 12 Hrs";
    whyBuyReason = "Harvested at dawn, zero wilt, crisp crunch guaranteed or instant refund.";
  } else if (savingsPercent >= 20) {
    whyBuyTag = "High Savings Pick";
    whyBuyReason = `Save ₹${savings} (${savingsPercent}% off retail price) today.`;
  }

  return {
    savings,
    savingsPercent,
    rating,
    verifiedOrders,
    whyBuyTag,
    whyBuyReason
  };
}

export default function ChatBot({ onOpenRecipe, onOpenTracking, isOpen: controlledIsOpen, onToggle: controlledOnToggle }) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (val) => {
    if (controlledOnToggle) {
      controlledOnToggle(typeof val === 'function' ? val(isOpen) : val);
    } else {
      setInternalIsOpen(val);
    }
  };

  // Responsiveness States
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 640 : false));
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 640;
      setIsMobile(mobile);
      if (mobile) setIsExpanded(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "👋 Hi! I'm your **FreshMart AI Decision & Grocery Assistant**.\n\nType any ingredient or dish (e.g. **'Palak Paneer'**, **'Mango'**, **'Milk'**) to view and **Add All Items & Ingredients to Cart in 1-Click**!",
      time: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [quantities, setQuantities] = useState({});
  const [expandedSteps, setExpandedSteps] = useState({});
  const [showCartAnalysisPrompt, setShowCartAnalysisPrompt] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { cart, addToCart, setIsCartOpen, grandTotal, totalItems } = useCart();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (cart.length > 0 && !showCartAnalysisPrompt) {
      setShowCartAnalysisPrompt(true);
    }
  }, [cart.length]);

  const speak = (text) => {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#_`]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.05;
    window.speechSynthesis.speak(utter);
  };

  const handleQtyChange = (itemId, delta) => {
    setQuantities((prev) => {
      const current = prev[itemId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const toggleSteps = (recipeId) => {
    setExpandedSteps((prev) => ({
      ...prev,
      [recipeId]: !prev[recipeId]
    }));
  };

  // Helper to check if an item name is already present in cart
  const getItemCartQty = (name) => {
    if (!name || !cart || cart.length === 0) return 0;
    const clean = name.toLowerCase().trim();
    const found = cart.find(i => {
      const iName = (i.name || '').toLowerCase();
      return iName === clean || iName.includes(clean) || clean.includes(iName);
    });
    return found ? (found.quantity || 1) : 0;
  };

  // 1-Click Add All Recipe Ingredients to Cart
  const handleAddAllRecipeIngredients = (recipe) => {
    if (!recipe || !recipe.ingredients) return;
    let addedCount = 0;
    let approxTotal = 0;

    recipe.ingredients.forEach((ing) => {
      const ingName = ing.productId || ing.name;
      const matched = ALL_FRESHMART_PRODUCTS.find((p) =>
        p.name.toLowerCase() === ingName.toLowerCase() ||
        p.name.toLowerCase().includes(ingName.toLowerCase()) ||
        ingName.toLowerCase().includes(p.name.toLowerCase())
      );

      const productToAdd = matched || {
        _id: 'rec_ing_' + Math.random().toString(36).substr(2, 9),
        name: ing.name,
        price: 45,
        unit: ing.qty || '1 unit',
        image: getRecipeImg(recipe),
        category: 'vegetable'
      };

      addToCart(productToAdd, 1);
      addedCount++;
      approxTotal += (Number(productToAdd.price) || 45);
    });

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
    } catch (e) {}

    const followUpMsg = {
      id: Date.now(),
      sender: 'bot',
      text: `🎉 Successfully added **all ${addedCount} ingredients** for **${recipe.title}** (₹${approxTotal}) to your cart!`,
      action: {
        label: `View Cart (${totalItems + addedCount} items) & Checkout`,
        onClick: () => setIsCartOpen(true)
      },
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, followUpMsg]);
  };

  // 1-Click Add All Matching Products to Cart
  const handleAddAllProducts = (productsList, label = "matching products") => {
    if (!productsList || productsList.length === 0) return;
    let addedUnits = 0;
    let totalPrice = 0;

    productsList.forEach((prod) => {
      const itemId = prod._id || prod.id || prod.name;
      const qty = quantities[itemId] || 1;
      addToCart(prod, qty);
      addedUnits += qty;
      totalPrice += (Number(prod.price) || 0) * qty;
    });

    try {
      confetti({ particleCount: 65, spread: 55, origin: { y: 0.65 } });
    } catch (e) {}

    const followUpMsg = {
      id: Date.now(),
      sender: 'bot',
      text: `🛒 Added **all ${productsList.length} ${label}** (${addedUnits} items • ₹${totalPrice}) to your cart!`,
      action: {
        label: `View Cart & Checkout`,
        onClick: () => setIsCartOpen(true)
      },
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, followUpMsg]);
  };

  // 1-Click Add Everything (Both Products & Recipe Ingredients)
  const handleAddEverything = (productsList, recipe) => {
    let itemsCount = 0;
    let totalPrice = 0;

    if (productsList && productsList.length > 0) {
      productsList.forEach((prod) => {
        const itemId = prod._id || prod.id || prod.name;
        const qty = quantities[itemId] || 1;
        addToCart(prod, qty);
        itemsCount += qty;
        totalPrice += (Number(prod.price) || 0) * qty;
      });
    }

    if (recipe && recipe.ingredients) {
      recipe.ingredients.forEach((ing) => {
        const ingName = ing.productId || ing.name;
        const matched = ALL_FRESHMART_PRODUCTS.find((p) =>
          p.name.toLowerCase() === ingName.toLowerCase() ||
          p.name.toLowerCase().includes(ingName.toLowerCase())
        );

        const productToAdd = matched || {
          _id: 'rec_ing_' + Math.random().toString(36).substr(2, 9),
          name: ing.name,
          price: 45,
          unit: ing.qty || '1 unit',
          image: getRecipeImg(recipe),
          category: 'vegetable'
        };

        addToCart(productToAdd, 1);
        itemsCount++;
        totalPrice += (Number(productToAdd.price) || 45);
      });
    }

    try {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}

    const msg = {
      id: Date.now(),
      sender: 'bot',
      text: `🚀 Added **everything found** (${itemsCount} total items • ₹${totalPrice}) directly to your cart!`,
      action: {
        label: `Proceed to Checkout (₹${grandTotal + totalPrice})`,
        onClick: () => setIsCartOpen(true)
      },
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, msg]);
  };

  // Add single product
  const handleAddSingleProduct = (product, qty = 1) => {
    addToCart(product, qty);
    const followUpMsg = {
      id: Date.now(),
      sender: 'bot',
      text: `🛒 Added **${qty}× ${product.name}** (₹${product.price * qty}) to your cart!`,
      action: {
        label: "Open Cart Drawer",
        onClick: () => setIsCartOpen(true)
      },
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, followUpMsg]);
  };

  // 1-Click Smart Basket Bulk Add
  const handleAddSmartBasket = (basket) => {
    let count = 0;
    basket.itemNames.forEach((name) => {
      const match = ALL_FRESHMART_PRODUCTS.find(p => p.name.toLowerCase().includes(name.toLowerCase())) || {
        _id: 'bsk_' + Math.random().toString(36).substr(2, 9),
        name: name,
        price: 55,
        unit: '1 pack',
        image: assetUrl('/image/freshmart-logo.svg'),
        category: 'vegetable'
      };
      addToCart(match, 1);
      count++;
    });

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}

    const msg = {
      id: Date.now(),
      sender: 'bot',
      text: `✅ Added the entire **${basket.title}** (${count} fresh items) into your cart!`,
      action: {
        label: "Proceed to Checkout",
        onClick: () => setIsCartOpen(true)
      },
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, msg]);
  };

  // Intelligent Cart Analysis
  const analyzeCartAndRecommend = () => {
    if (cart.length === 0) {
      return {
        text: "🛒 Your cart is currently empty! Would you like to start with our top-rated **Weekly Kitchen Essentials** under ₹250 or check today's 50% discount deals?",
        smartBaskets: SMART_BASKETS.slice(0, 2)
      };
    }

    const cartNames = cart.map(i => i.name.toLowerCase());
    const cartCategories = [...new Set(cart.map(i => i.category))];
    
    let pairingText = "";
    let recommendedItems = [];

    const hasDairy = cartCategories.includes('dairy');
    const hasVegetable = cartCategories.includes('vegetable');
    const hasFruit = cartCategories.includes('fruit');

    if (hasVegetable && !hasDairy) {
      pairingText = "💡 **Smart Pairing Insight**: You have fresh vegetables in your cart! Adding fresh paneer or curd completes a wholesome, balanced lunch rich in healthy protein.";
      recommendedItems = ALL_FRESHMART_PRODUCTS.filter(p => !p.name.includes('#') && ['Paneer Fresh', 'Curd Dahi', 'Butter'].some(n => p.name.includes(n))).slice(0, 3);
    } else if (hasDairy && !hasFruit) {
      pairingText = "💡 **Chef's Recommendation**: Top fresh bananas or mangoes pair deliciously with your dairy items for fresh breakfast smoothies.";
      recommendedItems = ALL_FRESHMART_PRODUCTS.filter(p => !p.name.includes('#') && ['Banana', 'Mango', 'Apple'].some(n => p.name.includes(n))).slice(0, 3);
    } else {
      pairingText = `💡 **Cart Audit Complete**: You have ${totalItems} item(s) totalling ₹${grandTotal}. Free delivery unlocks at ₹199! Here are verified customer favorites to complete your basket:`;
      recommendedItems = ALL_FRESHMART_PRODUCTS.filter(p => !p.name.includes('#') && p.rating >= 4.8 && !cartNames.includes(p.name.toLowerCase())).slice(0, 3);
    }

    return {
      text: pairingText,
      productsList: recommendedItems,
      action: {
        label: `View Cart (₹${grandTotal}) & Checkout`,
        onClick: () => setIsCartOpen(true)
      }
    };
  };

  const handleSend = (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    // Fast, ultra-responsive 180ms response
    setTimeout(() => {
      const botResponse = generateBotResponse(query);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          ...botResponse,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      speak(botResponse.text);
    }, 180);
  };

  // Master Universal Search & Add Engine
  const generateBotResponse = (q) => {
    const rawLower = q.toLowerCase().trim();
    // Normalize punctuation
    const lower = rawLower.replace(/[?!.,]/g, '').trim();

    // 1. Direct "Add All" Intent Handlers
    const isAddAllCommand = (
      lower.startsWith('add all') || 
      lower.startsWith('buy all') || 
      lower.startsWith('get all') || 
      lower.includes('add all to cart') || 
      lower.includes('add all in cart') ||
      lower.includes('add all ingredients') ||
      lower.includes('add all items') ||
      lower.includes('put all in cart')
    );

    if (isAddAllCommand) {
      // Extract target phrase after command words
      let target = lower
        .replace(/^(can you )?(please )?(add all|buy all|get all|put all)\s+/gi, '')
        .replace(/\s+(in cart|to cart|in my cart|to my cart|into cart)$/gi, '')
        .replace(/ingredients (for|of)\s+/gi, '')
        .replace(/items (for|of)\s+/gi, '')
        .trim();

      // If user typed only "add all in cart" or "add all items" without subject, check recent messages
      if (!target || target === 'items' || target === 'ingredients' || target === 'products' || target === 'everything') {
        const lastBotWithItems = [...messages].reverse().find(m => m.sender === 'bot' && (m.productsList || m.recipeCard));
        if (lastBotWithItems) {
          if (lastBotWithItems.productsList && lastBotWithItems.recipeCard) {
            handleAddEverything(lastBotWithItems.productsList, lastBotWithItems.recipeCard);
            return { text: "⚡ Adding all products and recipe ingredients from your previous search to your cart right now!" };
          } else if (lastBotWithItems.productsList) {
            handleAddAllProducts(lastBotWithItems.productsList, "items");
            return { text: `⚡ Adding all ${lastBotWithItems.productsList.length} items to your cart!` };
          } else if (lastBotWithItems.recipeCard) {
            handleAddAllRecipeIngredients(lastBotWithItems.recipeCard);
            return { text: `⚡ Adding all ingredients for **${lastBotWithItems.recipeCard.title}** to your cart!` };
          }
        }
        // Fallback: Add weekly essentials
        handleAddSmartBasket(SMART_BASKETS[0]);
        return {
          text: "🧺 Added our top-rated **Weekly Kitchen Essentials** (Milk, Onion, Tomato, Spinach) to your cart with 1 click!"
        };
      }

      // Check if target is category (e.g. "vegetables", "fruits", "dairy")
      const catMatches = ['fruit', 'vegetable', 'dairy', 'snack', 'drink'].filter(c => target.includes(c));
      if (catMatches.length > 0) {
        const cat = catMatches[0];
        const catItems = ALL_FRESHMART_PRODUCTS.filter(p => !p.name.includes('#') && p.category === cat).slice(0, 5);
        handleAddAllProducts(catItems, `fresh ${cat} items`);
        return {
          text: `🎉 Successfully added **${catItems.length} fresh ${cat} items** directly into your cart!`,
          action: {
            label: "Open Cart & Checkout",
            onClick: () => setIsCartOpen(true)
          }
        };
      }

      // Check if target matches a recipe
      const recipeMatch = (RECIPES || []).find(r => 
        target.includes(r.title.toLowerCase()) || 
        r.title.toLowerCase().includes(target) ||
        target.includes(r.id.replace(/-/g, ' '))
      );

      if (recipeMatch) {
        handleAddAllRecipeIngredients(recipeMatch);
        return {
          text: `👨‍🍳 Added all ${recipeMatch.ingredients?.length || 0} ingredients for **${recipeMatch.title}** directly into your cart!`,
          recipeCard: recipeMatch,
          action: {
            label: "Proceed to Checkout",
            onClick: () => setIsCartOpen(true)
          }
        };
      }

      // Check if target matches products
      const prodsMatch = ALL_FRESHMART_PRODUCTS.filter(p => !p.name.includes('#') && (
        p.name.toLowerCase().includes(target) || target.includes(p.name.toLowerCase())
      )).slice(0, 5);

      if (prodsMatch.length > 0) {
        handleAddAllProducts(prodsMatch, target);
        return {
          text: `🛒 Added all matching **${target}** products (${prodsMatch.length} items) directly into your cart!`,
          productsList: prodsMatch,
          action: {
            label: "View Cart & Checkout",
            onClick: () => setIsCartOpen(true)
          }
        };
      }
    }

    // 2. Cart Analysis & Review
    if (lower.includes('my cart') || lower.includes('review cart') || lower.includes('what should i add') || lower.includes('cart pairing')) {
      return analyzeCartAndRecommend();
    }

    // 3. Pre-made Smart Baskets / Meal Planning
    if (lower.includes('basket') || lower.includes('bundle') || lower.includes('plan') || lower.includes('essentials') || lower.includes('weekly')) {
      return {
        text: "🧺 Here are our **curated Decision-Maker Baskets** with verified farmer origins, budget caps, and 1-click checkout:",
        smartBaskets: SMART_BASKETS
      };
    }

    // 4. Comparison Intent (e.g. "milk vs curd" or "compare A2 vs regular")
    if (lower.includes('compare') || lower.includes(' vs ') || lower.includes('difference between') || lower.includes('which is better')) {
      let candidate1 = null;
      let candidate2 = null;

      if (lower.includes(' vs ')) {
        const parts = lower.split(' vs ');
        const t1 = parts[0].replace('compare', '').trim();
        const t2 = parts[1].trim();
        candidate1 = ALL_FRESHMART_PRODUCTS.find(p => !p.name.includes('#') && p.name.toLowerCase().includes(t1));
        candidate2 = ALL_FRESHMART_PRODUCTS.find(p => !p.name.includes('#') && p.name.toLowerCase().includes(t2));
      }

      if (!candidate1 || !candidate2) {
        candidate1 = ALL_FRESHMART_PRODUCTS.find(p => p.name.includes('A2 Desi Gir Cow Milk')) || ALL_FRESHMART_PRODUCTS[0];
        candidate2 = ALL_FRESHMART_PRODUCTS.find(p => p.name.includes('Amul Milk') || p.name.includes('Milk')) || ALL_FRESHMART_PRODUCTS[1];
      }

      return {
        text: `⚖️ **AI Head-to-Head Comparison**: Here is a clear decision breakdown between **${candidate1.name}** and **${candidate2.name}** to help you choose with confidence:`,
        comparison: {
          itemA: candidate1,
          itemB: candidate2
        }
      };
    }

    // 5. Order tracking
    if (lower.includes('track') || lower.includes('order status') || lower.includes('delivery status')) {
      return {
        text: "📦 You can track your order in real-time with GPS simulation, live delivery agent status, and digital invoice download!",
        action: {
          label: "Open Live Order Tracker",
          onClick: () => onOpenTracking && onOpenTracking()
        }
      };
    }

    // 6. Healthy / Diet / Gym queries
    if (lower.includes('keto') || lower.includes('diet') || lower.includes('protein') || lower.includes('gym')) {
      const healthyItems = ALL_FRESHMART_PRODUCTS.filter(p => 
        !p.name.includes('#') && ['Paneer Fresh', 'Spinach', 'Amul Milk', 'Broccoli', 'Curd Dahi', 'Avocado'].some(h => p.name.includes(h))
      ).slice(0, 4);

      const highProteinRecipe = (RECIPES || []).find(r => (r.diet || []).some(d => d.toLowerCase().includes('protein')) || r.id === 'palak-paneer');

      return {
        text: "🥗 Here are our verified **high-protein & clean-nutrition picks** from local organic farms with nutritional highlights:",
        productsList: healthyItems,
        recipeCard: highProteinRecipe,
        unifiedSearch: true,
        searchQuery: q,
        productsTotal: healthyItems.reduce((s, p) => s + p.price, 0)
      };
    }

    // 7. UNIFIED SEARCH FOR BOTH RECIPES & PRODUCTS
    // Clean deduplicated products
    const cleanCatalog = ALL_FRESHMART_PRODUCTS.filter(p => p && p.name && !p.name.includes('#'));
    
    // Find matching products
    const matchedProducts = [];
    const seenNames = new Set();
    for (const p of cleanCatalog) {
      const pName = p.name.toLowerCase();
      const pCat = (p.category || '').toLowerCase();
      const pDesc = (p.description || '').toLowerCase();

      const isMatch = (
        pName.includes(lower) || 
        lower.includes(pName) || 
        pCat === lower ||
        lower.split(' ').some(word => word.length >= 3 && pName.includes(word)) ||
        pDesc.includes(lower)
      );

      if (isMatch && !seenNames.has(pName)) {
        seenNames.add(pName);
        matchedProducts.push(p);
        if (matchedProducts.length >= 4) break;
      }
    }

    // Find matching recipes (by title, category, ingredient name, diet)
    const matchedRecipes = (RECIPES || []).filter((r) => {
      const title = (r.title || '').toLowerCase();
      const id = (r.id || '').toLowerCase().replace(/-/g, ' ');
      const cat = (r.category || '').toLowerCase();
      const diet = (r.diet || []).map(d => d.toLowerCase()).join(' ');
      const ingredientsMatch = (r.ingredients || []).some(ing => {
        const iName = (ing.name || '').toLowerCase();
        return lower.includes(iName) || iName.includes(lower) || lower.split(' ').some(w => w.length >= 3 && iName.includes(w));
      });

      return (
        title.includes(lower) ||
        lower.includes(title) ||
        id.includes(lower) ||
        lower.includes(id) ||
        ingredientsMatch ||
        (cat && lower.includes(cat)) ||
        (diet && lower.includes(diet))
      );
    }).slice(0, 2);

    const productsTotal = matchedProducts.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

    // Scenario A: Both matching products AND matching recipes found!
    if (matchedProducts.length > 0 && matchedRecipes.length > 0) {
      return {
        text: `🛒 I found **${matchedProducts.length} matching product${matchedProducts.length > 1 ? 's' : ''}** and **${matchedRecipes.length} chef recipe${matchedRecipes.length > 1 ? 's' : ''}** for "${q}":\n\nYou can add all items or all recipe ingredients to your cart with **1 tap**!`,
        unifiedSearch: true,
        searchQuery: q,
        productsList: matchedProducts,
        recipeCard: matchedRecipes[0],
        extraRecipes: matchedRecipes.slice(1),
        productsTotal: productsTotal
      };
    }

    // Scenario B: Only matching products found
    if (matchedProducts.length > 0) {
      return {
        text: `🛒 I found **${matchedProducts.length} matching item${matchedProducts.length > 1 ? 's' : ''}** for "${q}":\n\nTap **'Add All Items to Cart'** to add all ${matchedProducts.length} items at once:`,
        productsList: matchedProducts,
        productsTotal: productsTotal,
        searchQuery: q
      };
    }

    // Scenario C: Only matching recipe found
    if (matchedRecipes.length > 0) {
      const recipe = matchedRecipes[0];
      return {
        text: `👨‍🍳 Found Chef Recipe for **${recipe.title}**! You can add all **${recipe.ingredients?.length || 0} ingredients** with 1 click:`,
        recipeCard: recipe,
        extraRecipes: matchedRecipes.slice(1),
        searchQuery: q
      };
    }

    // 8. Category matches
    const categories = ['fruit', 'vegetable', 'dairy', 'drink', 'snack', 'dessert'];
    const matchedCategory = categories.find(cat => lower.includes(cat));
    if (matchedCategory) {
      const prods = cleanCatalog.filter(p => p.category === matchedCategory).slice(0, 4);
      const catTotal = prods.reduce((s, p) => s + (Number(p.price) || 0), 0);
      return {
        text: `🛒 Here are top-rated **fresh ${matchedCategory}s** ready for 1-click basket add:`,
        productsList: prods,
        productsTotal: catTotal,
        searchQuery: matchedCategory
      };
    }

    // 9. Default General Buying Guide
    return {
      text: "✨ How can I help you decide today?\n\n• Search **'Palak Paneer'** or **'Mango Lassi'** to add all ingredients with 1 click\n• Search any item like **'Milk'**, **'Tomato'**, **'Apple'** or **'Veggies'**\n• Type **'Add all in cart'** to bulk add all search items instantly\n• Type **'Smart Baskets'** for 1-click essentials under ₹250!"
    };
  };

  const toggleMic = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice speech recognition is supported in Chrome, Edge, and Safari.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    recognition.start();

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: "👋 Chat reset! Ask me for any grocery item or recipe to add all items to your cart with 1 tap.",
        time: 'Just now'
      }
    ]);
  };

  return (
    <>
      {/* Floating Modern Pill Trigger */}
      <div 
        style={{
          position: 'fixed',
          bottom: isMobile ? '16px' : '24px',
          right: isMobile ? '16px' : '24px',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        {!isOpen && !isMobile && (
          <div
            className="fm-chatbot-label"
            style={{
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: '700',
              padding: '8px 14px',
              borderRadius: '9999px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(51, 65, 85, 0.8)',
              cursor: 'pointer'
            }}
            onClick={() => setIsOpen(true)}
          >
            <Sparkles size={14} color="#f59e0b" />
            <span>AI Search & 1-Click Cart</span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            width: isMobile ? '50px' : '56px',
            height: isMobile ? '50px' : '56px',
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: isOpen 
              ? '0 10px 25px rgba(244, 63, 94, 0.4)' 
              : '0 10px 25px rgba(16, 185, 129, 0.45)',
            border: isOpen ? '2px solid #fda4af' : '2px solid #6ee7b7',
            backgroundColor: isOpen ? '#f43f5e' : '#10b981',
            color: '#ffffff',
            cursor: 'pointer',
            position: 'relative'
          }}
          aria-label="Toggle FreshBot AI"
        >
          {isOpen ? <X size={isMobile ? 22 : 26} color="#ffffff" /> : <Bot size={isMobile ? 24 : 28} color="#ffffff" />}
          {!isOpen && (
            <span 
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '13px',
                height: '13px',
                borderRadius: '9999px',
                backgroundColor: '#34d399',
                border: '2px solid #ffffff'
              }}
            />
          )}
        </button>
      </div>

      {/* Modern Responsive AI Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              bottom: isMobile ? '8px' : '90px',
              right: isMobile ? '8px' : '20px',
              left: isMobile ? '8px' : 'auto',
              zIndex: 99999,
              width: isMobile ? 'auto' : (isExpanded ? '720px' : '430px'),
              maxWidth: isMobile ? 'calc(100vw - 16px)' : 'calc(100vw - 32px)',
              height: isMobile ? 'calc(100dvh - 16px)' : (isExpanded ? '720px' : '610px'),
              maxHeight: isMobile ? '96vh' : '88vh',
              backgroundColor: '#ffffff',
              borderRadius: isMobile ? '20px' : '24px',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              transition: 'width 0.25s ease, height 0.25s ease'
            }}
          >
            {/* Header with Title, Expand, Audio & Close Buttons */}
            <div style={{
              background: 'linear-gradient(135deg, #065f46 0%, #059669 50%, #10b981 100%)',
              color: '#ffffff',
              padding: isMobile ? '10px 14px' : '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              flexShrink: 0
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <div style={{
                  width: isMobile ? '34px' : '38px',
                  height: isMobile ? '34px' : '38px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.3)'
                }}>
                  <Bot size={isMobile ? 19 : 22} color="#ffffff" />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <h3 style={{ margin: 0, fontSize: isMobile ? '13px' : '14px', fontWeight: '800', letterSpacing: '0.02em', color: '#ffffff' }}>
                      FreshBot AI
                    </h3>
                    <span style={{
                      fontSize: '8px',
                      textTransform: 'uppercase',
                      fontWeight: '800',
                      backgroundColor: 'rgba(255, 255, 255, 0.25)',
                      color: '#ffffff',
                      padding: '1px 5px',
                      borderRadius: '9999px',
                      border: '1px solid rgba(255, 255, 255, 0.3)'
                    }}>
                      1-CLICK CART
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '10.5px', color: 'rgba(255, 255, 255, 0.9)' }}>
                    Search products & recipes • Add all in 1-click
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                {!isMobile && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    style={{
                      padding: '6px',
                      borderRadius: '8px',
                      background: 'transparent',
                      border: 'none',
                      color: 'rgba(255, 255, 255, 0.85)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title={isExpanded ? "Collapse to compact mode" : "Expand to widescreen mode"}
                  >
                    {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                )}
                <button
                  onClick={clearChat}
                  style={{
                    padding: '6px',
                    borderRadius: '8px',
                    background: 'transparent',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.85)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Clear conversation"
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  onClick={() => setTtsEnabled(!ttsEnabled)}
                  style={{
                    padding: '6px',
                    borderRadius: '8px',
                    backgroundColor: ttsEnabled ? 'rgba(255, 255, 255, 0.3)' : 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title={ttsEnabled ? 'Mute voice responses' : 'Enable voice narration'}
                >
                  {ttsEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{
                    padding: '6px',
                    borderRadius: '8px',
                    background: 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Close chat"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Quick Action Search & Add Chips */}
            <div style={{
              backgroundColor: '#f8fafc',
              borderBottom: '1px solid #e2e8f0',
              padding: '6px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              overflowX: 'auto',
              whiteSpace: 'nowrap',
              WebkitOverflowScrolling: 'touch',
              flexShrink: 0
            }}>
              {[
                { label: 'Add All Veggies', icon: '🥦', q: 'Add all vegetables in cart' },
                { label: 'Add All Fruits', icon: '🍎', q: 'Add all fruits in cart' },
                { label: 'Palak Paneer', icon: '🥬', q: 'Palak Paneer recipe' },
                { label: 'Mango Lassi', icon: '🥭', q: 'Mango Lassi recipe' },
                { label: 'Add All Dairy', icon: '🥛', q: 'Add all dairy in cart' },
                { label: 'Smart Baskets', icon: '🧺', q: 'Show weekly smart baskets' },
                { label: 'Audit Cart', icon: '🛒', q: 'Review my cart pairings' },
                { label: 'Compare Milk', icon: '⚖️', q: 'Compare milk vs curd' }
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip.q)}
                  style={{
                    padding: '4px 9px',
                    backgroundColor: '#ffffff',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    borderRadius: '9999px',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    transition: 'all 0.15s ease',
                    flexShrink: 0
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#ecfdf5';
                    e.currentTarget.style.borderColor = '#10b981';
                    e.currentTarget.style.color = '#047857';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.borderColor = '#cbd5e1';
                    e.currentTarget.style.color = '#334155';
                  }}
                >
                  <span>{chip.icon}</span>
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>

            {/* Messages Container */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: isMobile ? '10px' : '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              backgroundColor: '#f8fafc'
            }}>
              {messages.map((m) => {
                const isUser = m.sender === 'user';
                return (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isUser ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <div style={{
                      maxWidth: isMobile ? '98%' : '94%',
                      borderRadius: '16px',
                      borderTopRightRadius: isUser ? '4px' : '16px',
                      borderTopLeftRadius: !isUser ? '4px' : '16px',
                      padding: '10px 14px',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      backgroundColor: isUser ? '#10b981' : '#ffffff',
                      color: isUser ? '#ffffff' : '#1e293b',
                      border: isUser ? 'none' : '1px solid #e2e8f0',
                      boxShadow: isUser ? '0 4px 12px rgba(16, 185, 129, 0.2)' : '0 2px 6px rgba(0, 0, 0, 0.04)'
                    }}>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>

                      {/* FEATURE: UNIFIED 1-CLICK ADD ALL MASTER BAR (FOR BOTH PRODUCTS & RECIPES) */}
                      {m.unifiedSearch && (m.productsList || m.recipeCard) && (
                        <div style={{
                          marginTop: '10px',
                          padding: '10px',
                          backgroundColor: '#ecfdf5',
                          borderRadius: '12px',
                          border: '1.5px solid #10b981',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '11px', fontWeight: '800', color: '#065f46', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Zap size={13} color="#059669" /> 1-Click Multi Add to Cart
                            </span>
                            <span style={{ fontSize: '10px', fontWeight: '700', color: '#047857' }}>
                              Apply for All Products & Recipes
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
                            {m.productsList && m.productsList.length > 0 && (
                              <button
                                onClick={() => handleAddAllProducts(m.productsList, m.searchQuery || "products")}
                                style={{
                                  flex: '1 1 auto',
                                  padding: '7px 12px',
                                  backgroundColor: '#10b981',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '8px',
                                  fontSize: '11px',
                                  fontWeight: '800',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)'
                                }}
                              >
                                <ShoppingBag size={13} />
                                <span>Add All {m.productsList.length} Products (₹{m.productsTotal})</span>
                              </button>
                            )}

                            {m.recipeCard && (
                              <button
                                onClick={() => handleAddAllRecipeIngredients(m.recipeCard)}
                                style={{
                                  flex: '1 1 auto',
                                  padding: '7px 12px',
                                  backgroundColor: '#059669',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '8px',
                                  fontSize: '11px',
                                  fontWeight: '800',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  boxShadow: '0 2px 6px rgba(5, 150, 105, 0.3)'
                                }}
                              >
                                <Utensils size={13} />
                                <span>Add All {m.recipeCard.ingredients?.length || 0} Recipe Ingredients</span>
                              </button>
                            )}

                            {m.productsList && m.recipeCard && (
                              <button
                                onClick={() => handleAddEverything(m.productsList, m.recipeCard)}
                                style={{
                                  width: '100%',
                                  padding: '7px 12px',
                                  backgroundColor: '#0f172a',
                                  color: '#34d399',
                                  border: '1px solid #059669',
                                  borderRadius: '8px',
                                  fontSize: '11px',
                                  fontWeight: '800',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  marginTop: '2px'
                                }}
                              >
                                <Sparkles size={13} color="#f59e0b" />
                                <span>Add Everything (Products + Recipe Ingredients) to Cart</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* FEATURE: INTERACTIVE RECIPE CARD WITH 1-CLICK ALL INGREDIENTS ADD */}
                      {m.recipeCard && (
                        <div style={{
                          marginTop: '10px',
                          borderRadius: '14px',
                          border: '1.5px solid #cbd5e1',
                          overflow: 'hidden',
                          backgroundColor: '#ffffff',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                        }}>
                          <div style={{ position: 'relative', height: '115px', width: '100%', backgroundColor: '#f1f5f9' }}>
                            <img
                              src={getRecipeImg(m.recipeCard)}
                              alt={m.recipeCard.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                            />
                            <div style={{
                              position: 'absolute',
                              inset: 0,
                              background: 'linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.2) 60%, transparent 100%)',
                              display: 'flex',
                              alignItems: 'flex-end',
                              padding: '10px 12px'
                            }}>
                              <div>
                                <h4 style={{
                                  margin: 0,
                                  fontWeight: '800',
                                  color: '#ffffff',
                                  fontSize: '13px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px'
                                }}>
                                  <span>{m.recipeCard.emoji || "👩‍🍳"}</span> {m.recipeCard.title}
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '10.5px', color: '#cbd5e1', marginTop: '3px' }}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <Clock size={12} color="#34d399" /> {m.recipeCard.cookTime || m.recipeCard.prepTime || "15m"}
                                  </span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <Flame size={12} color="#fb7185" /> {m.recipeCard.calories || 250} cal
                                  </span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <Users size={12} color="#38bdf8" /> Serves {m.recipeCard.servings || "2"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div style={{ padding: '10px' }}>
                            <div style={{ marginBottom: '8px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#475569' }}>
                                  Recipe Ingredients ({m.recipeCard.ingredients?.length || 0}):
                                </span>
                                <span style={{ fontSize: '10px', color: '#059669', fontWeight: '700' }}>
                                  Tap any chip to add individually
                                </span>
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {(m.recipeCard.ingredients || []).map((ing, i) => {
                                  const inCartQty = getItemCartQty(ing.productId || ing.name);
                                  return (
                                    <span
                                      key={i}
                                      onClick={() => {
                                        const matched = ALL_FRESHMART_PRODUCTS.find(p => p.name.toLowerCase().includes(ing.name.toLowerCase())) || {
                                          _id: 'rec_ing_' + Math.random().toString(36).substr(2, 9),
                                          name: ing.name,
                                          price: 45,
                                          unit: ing.qty || '1 unit',
                                          image: getRecipeImg(m.recipeCard),
                                          category: 'vegetable'
                                        };
                                        handleAddSingleProduct(matched, 1);
                                      }}
                                      style={{
                                        fontSize: '10px',
                                        backgroundColor: inCartQty > 0 ? '#ecfdf5' : '#f1f5f9',
                                        color: inCartQty > 0 ? '#065f46' : '#334155',
                                        border: inCartQty > 0 ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                                        padding: '3px 7px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '3px',
                                        fontWeight: inCartQty > 0 ? '700' : '500'
                                      }}
                                      title={inCartQty > 0 ? `${inCartQty} already in cart` : "Click to add this ingredient to cart"}
                                    >
                                      {inCartQty > 0 ? <Check size={10} color="#059669" /> : <span>+</span>}
                                      <span>{ing.name}</span>
                                      <span style={{ color: inCartQty > 0 ? '#047857' : '#94a3b8', fontSize: '9px' }}>({ing.qty})</span>
                                    </span>
                                  );
                                })}
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                              <button
                                onClick={() => handleAddAllRecipeIngredients(m.recipeCard)}
                                style={{
                                  flex: 1,
                                  padding: '7px 12px',
                                  backgroundColor: '#10b981',
                                  color: '#ffffff',
                                  border: 'none',
                                  fontWeight: '800',
                                  fontSize: '11px',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)'
                                }}
                              >
                                <ShoppingBag size={14} />
                                <span>Add All {m.recipeCard.ingredients?.length || 0} Ingredients to Cart</span>
                              </button>

                              <button
                                onClick={() => toggleSteps(m.recipeCard.id)}
                                style={{
                                  padding: '7px 10px',
                                  backgroundColor: '#f1f5f9',
                                  color: '#334155',
                                  border: '1px solid #cbd5e1',
                                  fontWeight: '700',
                                  fontSize: '11px',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <span>Steps</span>
                                {expandedSteps[m.recipeCard.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                            </div>

                            {expandedSteps[m.recipeCard.id] && m.recipeCard.steps && (
                              <div style={{
                                marginTop: '8px',
                                padding: '8px 10px',
                                backgroundColor: '#f8fafc',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                fontSize: '11px',
                                color: '#334155'
                              }}>
                                <span style={{ fontWeight: '800', color: '#047857', display: 'block', marginBottom: '4px' }}>
                                  Preparation Instructions:
                                </span>
                                <ol style={{ margin: 0, paddingLeft: '16px', lineHeight: '1.4' }}>
                                  {m.recipeCard.steps.map((step, idx) => (
                                    <li key={idx} style={{ marginBottom: '4px' }}>{step}</li>
                                  ))}
                                </ol>
                                {m.recipeCard.tip && (
                                  <div style={{ marginTop: '6px', padding: '6px 8px', backgroundColor: '#fef3c7', borderRadius: '6px', color: '#92400e', fontSize: '10px' }}>
                                    <strong>💡 Chef Tip:</strong> {m.recipeCard.tip}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* FEATURE: PRODUCT CARDS LIST WITH "ADD ALL PRODUCTS" HEADER BUTTON */}
                      {m.productsList && m.productsList.length > 0 && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {/* Standalone Add All Products banner if not already shown in unified search */}
                          {!m.unifiedSearch && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              backgroundColor: '#ecfdf5',
                              padding: '8px 10px',
                              borderRadius: '10px',
                              border: '1px solid #a7f3d0'
                            }}>
                              <span style={{ fontSize: '11px', fontWeight: '800', color: '#065f46' }}>
                                Found {m.productsList.length} items (₹{m.productsTotal || m.productsList.reduce((s, p) => s + p.price, 0)})
                              </span>
                              <button
                                onClick={() => handleAddAllProducts(m.productsList, m.searchQuery || "items")}
                                style={{
                                  padding: '5px 10px',
                                  backgroundColor: '#10b981',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: '800',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.25)'
                                }}
                              >
                                <ShoppingBag size={12} />
                                <span>Add All to Cart</span>
                              </button>
                            </div>
                          )}

                          {m.productsList.map((p) => {
                            const itemId = p._id || p.id || p.name;
                            const currentQty = quantities[itemId] || 1;
                            const details = getDecisionDetails(p);
                            const inCartQty = getItemCartQty(p.name);

                            return (
                              <div
                                key={itemId}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  padding: '10px',
                                  backgroundColor: '#ffffff',
                                  borderRadius: '12px',
                                  border: inCartQty > 0 ? '1.5px solid #10b981' : '1.5px solid #e2e8f0',
                                  gap: '8px',
                                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                                  position: 'relative'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <div style={{
                                    width: isMobile ? '46px' : '52px',
                                    height: isMobile ? '46px' : '52px',
                                    borderRadius: '8px',
                                    backgroundColor: '#f8fafc',
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                    border: '1px solid #cbd5e1',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <img
                                      src={assetUrl(p.image || '/image/freshmart-logo.svg')}
                                      alt={p.name}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                      onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                                    />
                                  </div>

                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                                      <h4 style={{
                                        margin: 0,
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        color: '#0f172a',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                      }}>
                                        {p.name}
                                      </h4>
                                      {inCartQty > 0 ? (
                                        <span style={{
                                          fontSize: '8.5px',
                                          backgroundColor: '#ecfdf5',
                                          color: '#047857',
                                          fontWeight: '800',
                                          padding: '1px 5px',
                                          borderRadius: '9999px',
                                          border: '1px solid #a7f3d0',
                                          flexShrink: 0
                                        }}>
                                          ✓ {inCartQty} in cart
                                        </span>
                                      ) : (
                                        <span style={{
                                          fontSize: '8.5px',
                                          backgroundColor: '#fef3c7',
                                          color: '#92400e',
                                          fontWeight: '800',
                                          padding: '1px 5px',
                                          borderRadius: '9999px',
                                          flexShrink: 0
                                        }}>
                                          ⭐ {details.rating}
                                        </span>
                                      )}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', fontSize: '11px', color: '#64748b' }}>
                                      <span style={{ fontWeight: '800', color: '#10b981', fontSize: '13px' }}>₹{p.price}</span>
                                      {p.oldPrice && <del style={{ color: '#94a3b8' }}>₹{p.oldPrice}</del>}
                                      <span>{p.unit}</span>
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                                    <div style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      backgroundColor: '#f8fafc',
                                      border: '1px solid #cbd5e1',
                                      borderRadius: '8px',
                                      padding: '2px 3px'
                                    }}>
                                      <button
                                        onClick={() => handleQtyChange(itemId, -1)}
                                        style={{
                                          width: '18px',
                                          height: '18px',
                                          border: 'none',
                                          background: 'transparent',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontWeight: 'bold',
                                          color: '#475569'
                                        }}
                                      >
                                        <Minus size={11} />
                                      </button>
                                      <span style={{ width: '16px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#0f172a' }}>
                                        {currentQty}
                                      </span>
                                      <button
                                        onClick={() => handleQtyChange(itemId, 1)}
                                        style={{
                                          width: '18px',
                                          height: '18px',
                                          border: 'none',
                                          background: 'transparent',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontWeight: 'bold',
                                          color: '#475569'
                                        }}
                                      >
                                        <Plus size={11} />
                                      </button>
                                    </div>

                                    <button
                                      onClick={() => handleAddSingleProduct(p, currentQty)}
                                      style={{
                                        padding: '6px 9px',
                                        backgroundColor: '#10b981',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontWeight: '700',
                                        fontSize: '11px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)'
                                      }}
                                    >
                                      <Plus size={12} />
                                      <span>Add</span>
                                    </button>
                                  </div>
                                </div>

                                <div style={{
                                  backgroundColor: '#f0fdf4',
                                  border: '1px solid #dcfce7',
                                  borderRadius: '8px',
                                  padding: '4px 8px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  fontSize: '10px'
                                }}>
                                  <span style={{ color: '#166534', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <ShieldCheck size={12} color="#16a34a" />
                                    {details.whyBuyTag}: {details.whyBuyReason}
                                  </span>
                                  {details.savings > 0 && (
                                    <span style={{ color: '#b45309', fontWeight: '800', whiteSpace: 'nowrap' }}>
                                      Save ₹{details.savings * currentQty}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* FEATURE: HEAD-TO-HEAD COMPARISON MATRIX */}
                      {m.comparison && (
                        <div style={{
                          marginTop: '12px',
                          backgroundColor: '#f8fafc',
                          borderRadius: '14px',
                          border: '1.5px solid #cbd5e1',
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
                            <span style={{ fontSize: '11px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Scale size={13} color="#059669" /> Decision Matrix
                            </span>
                            <span style={{ fontSize: '10px', color: '#64748b' }}>Comparing 2 items</span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            {[m.comparison.itemA, m.comparison.itemB].map((item, idx) => {
                              const details = getDecisionDetails(item);
                              return (
                                <div
                                  key={idx}
                                  style={{
                                    backgroundColor: '#ffffff',
                                    borderRadius: '10px',
                                    padding: '8px',
                                    border: idx === 0 ? '1.5px solid #10b981' : '1px solid #cbd5e1',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                    position: 'relative'
                                  }}
                                >
                                  {idx === 0 && (
                                    <span style={{
                                      position: 'absolute',
                                      top: '-7px',
                                      right: '6px',
                                      fontSize: '8px',
                                      fontWeight: '800',
                                      backgroundColor: '#10b981',
                                      color: '#ffffff',
                                      padding: '1px 5px',
                                      borderRadius: '9999px'
                                    }}>
                                      TOP VALUE
                                    </span>
                                  )}
                                  <div style={{ width: '100%', height: '54px', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#f1f5f9' }}>
                                    <img
                                      src={assetUrl(item.image || '/image/freshmart-logo.svg')}
                                      alt={item.name}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                      onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                                    />
                                  </div>
                                  <div>
                                    <h5 style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {item.name}
                                    </h5>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                      <span style={{ fontWeight: '800', color: '#059669', fontSize: '12px' }}>₹{item.price}</span>
                                      {item.oldPrice && <del style={{ fontSize: '10px', color: '#94a3b8' }}>₹{item.oldPrice}</del>}
                                    </div>
                                    <div style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>
                                      ⭐ {details.rating} ({details.verifiedOrders} bought)
                                    </div>
                                  </div>
                                  
                                  <div style={{ fontSize: '9px', backgroundColor: '#ecfdf5', color: '#065f46', padding: '4px', borderRadius: '6px', fontWeight: '600' }}>
                                    ✓ {details.whyBuyTag}
                                  </div>

                                  <button
                                    onClick={() => handleAddSingleProduct(item, 1)}
                                    style={{
                                      marginTop: 'auto',
                                      padding: '6px',
                                      backgroundColor: '#059669',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      fontSize: '10px',
                                      fontWeight: '800',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Plus size={12} />
                                    <span>Select & Add</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* FEATURE: PRE-MADE SMART BASKETS */}
                      {m.smartBaskets && (
                        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {m.smartBaskets.map((basket) => (
                            <div
                              key={basket.id}
                              style={{
                                backgroundColor: '#ffffff',
                                border: '1.5px solid #cbd5e1',
                                borderRadius: '12px',
                                padding: '10px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <div>
                                  <h4 style={{ margin: 0, fontSize: '12px', fontWeight: '800', color: '#0f172a' }}>
                                    {basket.title}
                                  </h4>
                                  <span style={{ fontSize: '9px', fontWeight: '700', color: '#047857', backgroundColor: '#ecfdf5', padding: '1px 6px', borderRadius: '9999px', display: 'inline-block', marginTop: '2px' }}>
                                    {basket.tag}
                                  </span>
                                </div>
                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#059669', backgroundColor: '#f0fdf4', padding: '3px 8px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                                  {basket.budget}
                                </span>
                              </div>

                              <p style={{ margin: 0, fontSize: '11px', color: '#475569', lineHeight: '1.4' }}>
                                {basket.description}
                              </p>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {basket.itemNames.map((item, idx) => (
                                  <span
                                    key={idx}
                                    style={{
                                      fontSize: '9px',
                                      backgroundColor: '#f1f5f9',
                                      color: '#334155',
                                      padding: '2px 6px',
                                      borderRadius: '4px',
                                      fontWeight: '600'
                                    }}
                                  >
                                    ✓ {item}
                                  </span>
                                ))}
                              </div>

                              <button
                                onClick={() => handleAddSmartBasket(basket)}
                                style={{
                                  padding: '7px 12px',
                                  backgroundColor: '#10b981',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '8px',
                                  fontWeight: '800',
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)'
                                }}
                              >
                                <ShoppingBag size={13} />
                                <span>1-Click Add Whole Basket to Cart</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* General Action Button */}
                      {m.action && (
                        <button
                          onClick={m.action.onClick}
                          style={{
                            marginTop: '10px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            backgroundColor: '#ecfdf5',
                            color: '#047857',
                            borderRadius: '8px',
                            fontWeight: '800',
                            fontSize: '11px',
                            border: '1px solid #a7f3d0',
                            cursor: 'pointer'
                          }}
                        >
                          <Sparkles size={12} color="#059669" />
                          <span>{m.action.label}</span>
                        </button>
                      )}
                    </div>
                    <span style={{ fontSize: '10px', color: '#94a3b8', marginTop: '3px', padding: '0 4px' }}>{m.time}</span>
                  </div>
                );
              })}

              {isTyping && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  width: '54px',
                  padding: '8px 12px',
                  borderRadius: '16px',
                  borderTopLeftRadius: '4px'
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Smart Cart Floating Summary Ribbon */}
            {cart.length > 0 && (
              <div style={{
                backgroundColor: '#ecfdf5',
                borderTop: '1px solid #a7f3d0',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11px',
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#065f46', fontWeight: '700' }}>
                  <ShoppingBag size={14} color="#059669" />
                  <span>Cart: {totalItems} item(s) • ₹{grandTotal}</span>
                </div>
                <button
                  onClick={() => setIsCartOpen(true)}
                  style={{
                    backgroundColor: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '10px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>Checkout</span>
                  <ArrowRight size={10} />
                </button>
              </div>
            )}

            {/* Responsive Input Form Row */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                padding: isMobile ? '8px 12px' : '10px 14px',
                backgroundColor: '#ffffff',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexShrink: 0
              }}
            >
              <button
                type="button"
                onClick={toggleMic}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9999px',
                  border: isListening ? 'none' : '1px solid #cbd5e1',
                  backgroundColor: isListening ? '#f43f5e' : '#f8fafc',
                  color: isListening ? '#ffffff' : '#475569',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
                title="Voice input"
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>

              <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '12px' }} />
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isMobile ? "Search item, recipe, or 'add all'..." : "Search e.g. 'Palak Paneer', 'Mango', 'Add all veggies'..."}
                  style={{
                    width: '100%',
                    backgroundColor: '#f8fafc',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '9999px',
                    padding: '8px 30px 8px 32px',
                    fontSize: '13px',
                    color: '#1e293b',
                    outline: 'none'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#10b981';
                    e.target.style.backgroundColor = '#ffffff';
                    e.target.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#cbd5e1';
                    e.target.style.backgroundColor = '#f8fafc';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {input && (
                  <button
                    type="button"
                    onClick={() => { setInput(''); inputRef.current?.focus(); }}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      background: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!input.trim()}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9999px',
                  backgroundColor: input.trim() ? '#10b981' : '#e2e8f0',
                  color: input.trim() ? '#ffffff' : '#94a3b8',
                  border: 'none',
                  cursor: input.trim() ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: input.trim() ? '0 2px 8px rgba(16, 185, 129, 0.3)' : 'none'
                }}
                title="Send message"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
