import React, { useState, useEffect, lazy, Suspense, Component } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import LandingLogin from './components/LandingLogin';
import FeaturedCurations from './components/FeaturedCurations';

const RecipeModal = lazy(() => import('./components/RecipeModal'));
const OrderTrackingModal = lazy(() => import('./components/OrderTrackingModal'));
const AdminPortal = lazy(() => import('./components/AdminPortal'));
const RealTimeBillModal = lazy(() => import('./components/RealTimeBillModal'));
const ChatBot = lazy(() => import('./components/ChatBot'));
import { FALLBACK_PRODUCTS } from './data/catalogData';
import { normalizeProductsCatalog, validateCatalogDev } from './data/normalizeCatalog';
import { getProductImageUrl, validateProductImagesDev, registerCatalogImages, NEUTRAL_PLACEHOLDER, toProductSlug } from './data/productImages';
import { apiUrl, assetUrl } from './config/runtime';
import { useCart } from './context/CartContext';
import { useAuth } from './context/AuthContext';
import { Sparkles, ArrowRight, ShieldCheck, Truck, RefreshCw, Award, Heart, Check, X, Star, ChevronDown, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '1.5rem' }}>
          <div style={{ maxWidth: '460px', width: '100%', background: '#ffffff', borderRadius: '20px', padding: '2rem', textAlign: 'center', boxShadow: '0 20px 45px rgba(15,23,42,0.12)', border: '1px solid #e2e8f0' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>Something went wrong rendering the page</h2>
            <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '1.25rem' }}>
              {this.state.error?.message || 'Unexpected UI error.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.75rem' }}
            >
              Reload FreshMart
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const { addToCart, setIsCartOpen } = useCart();
  const { user, token } = useAuth();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state — let visitors browse freely without forcing signup on first visit
  const [showAuth, setShowAuth] = useState(false);

  const [showRecipes, setShowRecipes] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [showBill, setShowBill] = useState(false);
  const [latestBill, setLatestBill] = useState(null);

  const [personalizedItems, setPersonalizedItems] = useState([]);
  const [favoriteCategories, setFavoriteCategories] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeToast, setActiveToast] = useState(null);
  const [hasActiveOrders, setHasActiveOrders] = useState(false);
  const [browserAlertsEnabled, setBrowserAlertsEnabled] = useState(() => {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('freshmart_browser_alerts') === 'on';
    } catch {
      return false;
    }
  });

  const PAGE_SIZE = 30;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [allCatalog, setAllCatalog] = useState(FALLBACK_PRODUCTS);

  // Debounce search input by 300ms to avoid firing API calls on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch real products from Express backend API or normalized dataset
  useEffect(() => {
    const controller = new AbortController();
    async function loadCatalog() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (activeCategory && activeCategory !== 'all') queryParams.append('category', activeCategory);
        if (debouncedSearch) queryParams.append('search', debouncedSearch);

        const res = await fetch(apiUrl(`/api/products?${queryParams.toString()}`), {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (data.products && data.products.length > 0) {
            const { products: deduped } = normalizeProductsCatalog(data.products);
            setProducts(deduped);
            setAllCatalog(deduped);
          } else {
            filterLocal(activeCategory, debouncedSearch);
          }
        } else {
          filterLocal(activeCategory, debouncedSearch);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          filterLocal(activeCategory, debouncedSearch);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCatalog();
    return () => controller.abort();
  }, [activeCategory, debouncedSearch]);

  async function filterLocal(cat, search) {
    const { NORMALIZED_PRODUCTS } = await import('./data/normalizedProducts');
    registerCatalogImages(NORMALIZED_PRODUCTS);
    let list = [...NORMALIZED_PRODUCTS];
    if (cat && cat !== 'all') {
      list = list.filter((p) => p.category?.toLowerCase() === cat.toLowerCase());
    }
    if (search && search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          (p.baseName || p.name)?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }
    setProducts(list);
    setAllCatalog(NORMALIZED_PRODUCTS);
  }

  // Reset visibleCount whenever category or debounced search changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, debouncedSearch]);

  // Dev-only image & catalog deduplication validation warnings
  useEffect(() => {
    validateProductImagesDev(products);
    validateCatalogDev(products);
  }, [products]);

  const displayedProducts = products.slice(0, visibleCount);

  // Helper to pick diverse products by distinct image & clean names
  const { dailyFreshItems, trendingItems, dailyOffers } = React.useMemo(() => {
    function pickDiverse(items, max = 6, filterFn = () => true) {
      const seen = new Set();
      const res = [];
      for (const item of items) {
        if (!item || !item.name) continue;
        if (item.name.includes('#')) continue;
        if (filterFn(item) && !seen.has(item.image)) {
          seen.add(item.image);
          res.push(item);
          if (res.length >= max) break;
        }
      }
      return res;
    }

    const daily = pickDiverse(allCatalog, 6, (p) => p.category === 'vegetable' || p.category === 'fruit');
    const trend = pickDiverse(allCatalog, 6, (p) => p.rating === '4.9' || p.offer?.includes('BEST SELLER'));
    
    // Daily Offers: highest discount percentage
    const discountItems = allCatalog
      .filter((p) => p.oldPrice && p.oldPrice > p.price && !p.name.includes('#'))
      .map((p) => ({
        ...p,
        discountPct: Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
      }))
      .sort((a, b) => b.discountPct - a.discountPct);

    const offers = [];
    const offerImages = new Set();
    for (const item of discountItems) {
      if (!offerImages.has(item.image)) {
        offerImages.add(item.image);
        offers.push(item);
        if (offers.length >= 6) break;
      }
    }

    return {
      dailyFreshItems: daily,
      trendingItems: trend,
      dailyOffers: offers
    };
  }, [allCatalog]);

  const refreshRecommendations = async () => {
    if (!user || !token) {
      setPersonalizedItems([]);
      setFavoriteCategories([]);
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/recommendations'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && data.hasHistory && Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        const { products: normalizedRecs } = normalizeProductsCatalog(data.recommendations);
        setPersonalizedItems(normalizedRecs.filter((p) => p.inStock !== false));
        setFavoriteCategories(Array.isArray(data.favoriteCategories) ? data.favoriteCategories : []);
      } else {
        setPersonalizedItems([]);
        setFavoriteCategories([]);
      }
    } catch {}
  };

  const pushOrderAlert = (alertObj) => {
    setNotifications((prev) => {
      if (prev.some((n) => n.orderId === alertObj.orderId && n.status === alertObj.status)) {
        return prev;
      }
      const next = [alertObj, ...prev].slice(0, 15);
      if (user?.id) {
        try {
          localStorage.setItem(`freshmart_alerts_${user.id}`, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
    setActiveToast(alertObj);
    if (browserAlertsEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(`FreshMart Order #${alertObj.orderId}: ${alertObj.status}`, {
          body: alertObj.message,
        });
      } catch {}
    }
  };

  const syncOrdersForAlerts = async () => {
    if (!user?.id || !token || (typeof document !== 'undefined' && document.hidden)) return;
    try {
      const res = await fetch(apiUrl('/api/orders'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      const ordersList = Array.isArray(data?.orders) ? data.orders : [];
      const activeFound = ordersList.some(
        (o) => o.status && o.status !== 'Delivered' && o.status !== 'Cancelled'
      );
      setHasActiveOrders(activeFound);

      const storageKey = `freshmart_known_orders_${user.id}`;
      let known = {};
      try {
        known = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
      } catch {
        known = {};
      }
      const hadKnownBefore = Object.keys(known).length > 0;
      const updatedKnown = { ...known };

      for (const ord of ordersList) {
        const prevStatus = known[ord.orderId];
        updatedKnown[ord.orderId] = ord.status;

        const isActiveStatus = ord.status !== 'Delivered' && ord.status !== 'Cancelled';
        const shouldAlert =
          (prevStatus && prevStatus !== ord.status) ||
          (!prevStatus && (hadKnownBefore || isActiveStatus));

        if (shouldAlert) {
          const etaPart =
            isActiveStatus && ord.estimatedDeliveryMinutes
              ? ` • Est. ~${ord.estimatedDeliveryMinutes} mins`
              : '';
          pushOrderAlert({
            id: `${ord.orderId}:${ord.status}:${Date.now()}`,
            orderId: ord.orderId,
            status: ord.status,
            estimatedDeliveryMinutes: ord.estimatedDeliveryMinutes,
            message: prevStatus
              ? `Status updated from ${prevStatus} to ${ord.status}${etaPart}.`
              : `Order ${ord.status} (₹${ord.totalAmount})${etaPart}.`,
            timeLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            unread: true,
          });
        }
      }

      try {
        localStorage.setItem(storageKey, JSON.stringify(updatedKnown));
      } catch {}
    } catch {}
  };

  useEffect(() => {
    if (!user?.id || !token) {
      setPersonalizedItems([]);
      setFavoriteCategories([]);
      setNotifications([]);
      setHasActiveOrders(false);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(`freshmart_alerts_${user.id}`) || '[]');
      if (Array.isArray(saved)) setNotifications(saved);
    } catch {
      setNotifications([]);
    }
    refreshRecommendations();
    syncOrdersForAlerts();
  }, [user?.id, token]);

  useEffect(() => {
    if (!user?.id || !token || !hasActiveOrders) return;
    const poll = setInterval(syncOrdersForAlerts, 15000);
    const onFocus = () => syncOrdersForAlerts();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(poll);
      window.removeEventListener('focus', onFocus);
    };
  }, [user?.id, token, hasActiveOrders, browserAlertsEnabled]);

  useEffect(() => {
    if (!activeToast) return;
    const t = setTimeout(() => setActiveToast(null), 8000);
    return () => clearTimeout(t);
  }, [activeToast]);

  const handleMarkAllRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, unread: false }));
      if (user?.id) {
        try {
          localStorage.setItem(`freshmart_alerts_${user.id}`, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  };

  const handleSelectNotification = (alert) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === alert.id ? { ...n, unread: false } : n));
      if (user?.id) {
        try {
          localStorage.setItem(`freshmart_alerts_${user.id}`, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
    setTrackedOrderId(alert.orderId);
    setShowTracking(true);
  };

  const handleToggleBrowserAlerts = async () => {
    if (typeof Notification === 'undefined') return;
    if (browserAlertsEnabled) {
      setBrowserAlertsEnabled(false);
      localStorage.setItem('freshmart_browser_alerts', 'off');
      return;
    }
    if (Notification.permission === 'granted') {
      setBrowserAlertsEnabled(true);
      localStorage.setItem('freshmart_browser_alerts', 'on');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setBrowserAlertsEnabled(true);
      localStorage.setItem('freshmart_browser_alerts', 'on');
    }
  };

  const handleCheckoutSuccess = (orderId, billDetails) => {
    setTrackedOrderId(orderId);
    if (billDetails) {
      setLatestBill(billDetails);
      setShowBill(true);
      if (user?.id) {
        const etaMins = billDetails.estimatedDeliveryMinutes;
        try {
          const storageKey = `freshmart_known_orders_${user.id}`;
          const known = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
          known[orderId] = billDetails.status || 'Confirmed';
          localStorage.setItem(storageKey, JSON.stringify(known));
        } catch {}
        pushOrderAlert({
          id: `${orderId}:Confirmed:${Date.now()}`,
          orderId,
          status: billDetails.status || 'Confirmed',
          estimatedDeliveryMinutes: etaMins,
          message: `Order confirmed (₹${billDetails.grandTotal})${etaMins ? ` • Est. ~${etaMins} mins` : ''}.`,
          timeLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unread: true,
        });
        setHasActiveOrders(true);
      }
    } else {
      setShowTracking(true);
    }
    refreshRecommendations();
  };

  if (!user) {
    return <LandingLogin onAdminSuccess={() => setShowAdmin(true)} />;
  }

  const unreadAlertsCount = notifications.filter((n) => n.unread).length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      
      {/* Dynamic Header */}
      <Navbar
        onSearch={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        onOpenRecipes={() => setShowRecipes(true)}
        onOpenTracking={() => setShowTracking(true)}
        onOpenAuth={() => setShowAuth(true)}
        onOpenAdmin={() => setShowAdmin(true)}
        onOpenChat={() => setShowChat((prev) => !prev)}
        notifications={notifications}
        unreadCount={unreadAlertsCount}
        onMarkAllRead={handleMarkAllRead}
        onSelectNotification={handleSelectNotification}
        browserAlertsEnabled={browserAlertsEnabled}
        onToggleBrowserAlerts={handleToggleBrowserAlerts}
      />

      {/* Live Order Status Alert Toast */}
      {activeToast && (
        <div
          style={{
            position: 'fixed',
            top: '76px',
            right: '16px',
            zIndex: 1200,
            maxWidth: 'min(360px, calc(100vw - 32px))',
            background: '#0f172a',
            color: '#ffffff',
            borderRadius: '14px',
            padding: '0.85rem 1rem',
            boxShadow: '0 20px 40px rgba(15, 23, 42, 0.35)',
            border: '1px solid #10b981',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.7rem',
          }}
        >
          <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Bell size={16} color="#ffffff" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#34d399' }}>
              Order #{activeToast.orderId} • {activeToast.status}
            </div>
            <div style={{ fontSize: '0.76rem', color: '#e2e8f0', marginTop: '2px' }}>
              {activeToast.message}
            </div>
            <button
              type="button"
              onClick={() => {
                const target = activeToast;
                setActiveToast(null);
                handleSelectNotification(target);
              }}
              style={{
                marginTop: '0.45rem',
                background: '#10b981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '7px',
                padding: '0.28rem 0.6rem',
                fontSize: '0.72rem',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Track Live
            </button>
          </div>
          <button
            type="button"
            aria-label="Dismiss order alert"
            onClick={() => setActiveToast(null)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Hero Showcase Section (Responsive across phones, tablets & desktop) */}
      <section className="fm-hero-section">
        <div className="container fm-hero-grid">
          
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            style={{ minWidth: 0 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#ffffff', padding: '0.24rem 0.6rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '700', color: '#047857', marginBottom: '0.6rem', boxShadow: '0 2px 6px rgba(16,185,129,0.12)' }}>
              <Sparkles size={12} color="#10b981" />
              <span>HYPERLOCAL ORGANIC GROCERY</span>
            </div>

            <h1 className="fm-hero-title">
              Fresh, Pure Groceries <br />
              <span style={{ color: '#059669', background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Delivered in 10 Mins.
              </span>
            </h1>

            <p style={{ fontSize: 'clamp(0.84rem, 2.6vw, 0.94rem)', color: '#334155', marginBottom: '1rem', maxWidth: '460px', lineHeight: 1.5 }}>
              Directly harvested from local verified farms. Chemical-free greens, hormone-free A2 dairy, and bakery items at farm-direct prices.
            </p>

            <div className="fm-hero-actions">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn btn-primary"
              >
                <span>Shop Fresh Catalog</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={() => setShowRecipes(true)}
                className="btn btn-outline"
                style={{ background: '#ffffff' }}
              >
                <span>Browse 90+ Recipes</span>
              </button>
            </div>

            {/* Feature Perks */}
            <div className="fm-hero-perks">
              <div>
                <div style={{ fontWeight: '800', fontSize: 'clamp(0.9rem, 2.8vw, 1.05rem)', color: '#064e3b' }}>10 Mins</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>Fast Delivery</div>
              </div>
              <div>
                <div style={{ fontWeight: '800', fontSize: 'clamp(0.9rem, 2.8vw, 1.05rem)', color: '#064e3b' }}>100% Pure</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>A2 Certified</div>
              </div>
              <div>
                <div style={{ fontWeight: '800', fontSize: 'clamp(0.9rem, 2.8vw, 1.05rem)', color: '#064e3b' }}>Zero Extra</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>Free &gt;₹199</div>
              </div>
            </div>
          </motion.div>

          {/* Right Visual Floating Card (Horizontal compact strip on mobile, full card on desktop) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="fm-spotlight-wrap"
          >
            <div className="fm-spotlight-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#059669', background: '#ecfdf5', padding: '0.18rem 0.48rem', borderRadius: '9999px' }}>
                  🔥 Farm Harvested
                </span>
                <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Verified Fresh</span>
              </div>

              <div className="fm-spotlight-body">
                <div className="fm-spotlight-media">
                  <img
                    src={assetUrl('/image/spinach.png')}
                    alt="Organic Harvest"
                    style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.08))' }}
                    onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                  />
                </div>

                <div className="fm-spotlight-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Organic Spinach &amp; Greens</h3>
                      <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Harvested 5:00 AM • Nashik</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '1.08rem', fontWeight: '800', color: '#059669', lineHeight: 1.1 }}>₹35</div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8', textDecoration: 'line-through' }}>₹48</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(FALLBACK_PRODUCTS[0], 1);
                      setIsCartOpen(true);
                    }}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '0.6rem', padding: '0.48rem', fontSize: '0.82rem' }}
                  >
                    Quick Add to Basket
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* Main Catalog Section */}
      <main id="catalog-section" className="container fm-catalog-main">
        
        {/* Curated Special Rows (Order History Picks, Daily Fresh, Trending Items, Daily Offers) */}
        {activeCategory === 'all' && !searchQuery && (
          <FeaturedCurations
            personalizedItems={personalizedItems}
            favoriteCategories={favoriteCategories}
            dailyFreshItems={dailyFreshItems}
            trendingItems={trendingItems}
            dailyOffers={dailyOffers}
            onSelectCategory={(cat) => setActiveCategory(cat)}
            onQuickView={(p) => setQuickViewProduct(p)}
          />
        )}

        {/* Section title & count */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
              {activeCategory === 'all' ? 'All Farm Fresh Groceries' : `${activeCategory.toUpperCase()} Produce`}
            </h2>
            <p style={{ fontSize: '0.825rem', color: '#64748b', margin: 0 }}>
              Showing {products.length} organic grocery items ready for 10-minute dispatch
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>Sort:</span>
            <select
              onChange={(e) => {
                const val = e.target.value;
                const sorted = [...products];
                if (val === 'price-low') sorted.sort((a, b) => a.price - b.price);
                if (val === 'price-high') sorted.sort((a, b) => b.price - a.price);
                if (val === 'rating') sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                setProducts(sorted);
              }}
              style={{ padding: '0.35rem 0.65rem', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', fontSize: '0.8rem', fontWeight: '600', color: '#334155', outline: 'none' }}
            >
              <option value="featured">Featured / Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Customer Rating</option>
            </select>
          </div>
        </div>

        {/* Product Cards Grid */}
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔍</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#1e293b' }}>No matching items found</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>Try searching for a different keyword or category.</p>
            <button
              onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
              className="btn btn-primary"
              style={{ marginTop: '1rem', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              <AnimatePresence>
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id || product._id || toProductSlug(product.name)}
                    product={product}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Load More Button */}
            {visibleCount < products.length && (
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="btn btn-outline"
                  style={{
                    padding: '0.65rem 1.6rem',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    background: '#ffffff',
                    border: '1.5px solid #10b981',
                    color: '#059669',
                    borderRadius: '9999px',
                    boxShadow: '0 3px 12px rgba(16, 185, 129, 0.12)'
                  }}
                >
                  <ChevronDown size={16} />
                  <span>Load More Products ({displayedProducts.length} of {products.length})</span>
                </button>
              </div>
            )}
          </>
        )}

      </main>

      {/* Freshness & Trust Guarantee Bar (Compact Single Line) */}
      <section style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '1.15rem 0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Truck size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>10-Minute Dispatch</h4>
              <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Nearest cold dark store</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Award size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>100% Quality Guarantee</h4>
              <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Instant refund if not satisfied</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Pesticide & Hormone Free</h4>
              <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Lab-certified daily produce</p>
            </div>
          </div>

        </div>
      </section>

      {/* Footer (Compact, Responsive & FAB-safe) */}
      <footer className="fm-footer">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="fm-footer-row">
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', marginBottom: '0.2rem' }}>
                Fresh<span style={{ color: '#10b981' }}>Mart</span>
              </div>
              <p style={{ fontSize: '0.76rem', maxWidth: '300px', lineHeight: 1.4, margin: 0 }}>
                Hyperlocal fresh produce &amp; organic grocery network.
              </p>
            </div>

            <div className="fm-footer-links">
              <a href="#catalog-section" style={{ color: '#94a3b8', textDecoration: 'none' }}>Catalog</a>
              <span onClick={() => setShowRecipes(true)} style={{ cursor: 'pointer', color: '#94a3b8' }}>90+ Recipes</span>
              <span onClick={() => setShowTracking(true)} style={{ cursor: 'pointer', color: '#94a3b8' }}>Live Tracking</span>
              {user?.role === 'admin' && (
                <span onClick={() => setShowAdmin(true)} style={{ color: '#10b981', cursor: 'pointer', fontWeight: '700' }}>Admin ERP ↗</span>
              )}
            </div>

            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
              Helpline: +91 (22) 8000-FRESH • 6:00 AM – 11:30 PM
            </div>
          </div>

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '0.75rem', textAlign: 'center', fontSize: '0.72rem', color: '#64748b' }}>
            © 2026 FreshMart Inc. Built with React & Vite.
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CartDrawer onCheckoutSuccess={handleCheckoutSuccess} />
      <Suspense fallback={null}>
        {showBill && (
          <RealTimeBillModal
            isOpen={showBill}
            onClose={() => setShowBill(false)}
            billData={latestBill}
            onTrackOrder={(orderId) => {
              setTrackedOrderId(orderId);
              setShowTracking(true);
            }}
          />
        )}
        {showRecipes && <RecipeModal isOpen={showRecipes} onClose={() => setShowRecipes(false)} />}
        {showTracking && <OrderTrackingModal isOpen={showTracking} onClose={() => setShowTracking(false)} targetOrderId={trackedOrderId} />}
        {showAdmin && <AdminPortal isOpen={showAdmin} onClose={() => setShowAdmin(false)} />}
      </Suspense>
      
      {/* Auth Modal (firstly opens signup for new users) */}
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} initialSignUp={true} />

      {/* Quick View Product Modal */}
      {quickViewProduct && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(5px)', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '500px', padding: '1.75rem', position: 'relative' }}>
            <button
              onClick={() => setQuickViewProduct(null)}
              style={{ position: 'absolute', right: '1.25rem', top: '1.25rem', background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <X size={18} color="#64748b" />
            </button>

            <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '16px', marginBottom: '1.25rem', overflow: 'hidden' }}>
              <img
                src={getProductImageUrl(quickViewProduct)}
                alt={quickViewProduct.name}
                width={200}
                height={200}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = NEUTRAL_PLACEHOLDER; }}
              />
            </div>

            <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              {quickViewProduct.category} {quickViewProduct.origin ? `• ${quickViewProduct.origin}` : ''}
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.5rem' }}>
              {quickViewProduct.name}
            </h3>

            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              {quickViewProduct.description || 'Finest quality grocery item sourced fresh daily.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f172a' }}>
                  ₹{quickViewProduct.price}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{quickViewProduct.unit}</div>
              </div>

              <button
                onClick={() => {
                  addToCart(quickViewProduct, 1);
                  setQuickViewProduct(null);
                  setIsCartOpen(true);
                }}
                className="btn btn-primary"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Intelligent AI ChatBot with Voice and Direct Cart Injection */}
      <Suspense fallback={null}>
        <ChatBot
          isOpen={showChat}
          onToggle={setShowChat}
          onOpenRecipe={(recipe) => {
            setShowRecipes(true);
          }}
          onOpenTracking={() => {
            setShowTracking(true);
          }}
        />
      </Suspense>

    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppContent />
    </AppErrorBoundary>
  );
}
