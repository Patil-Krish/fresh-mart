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
import { Sparkles, ArrowRight, ShieldCheck, Truck, RefreshCw, Award, Heart, Check, X, Star, ChevronDown } from 'lucide-react';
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
  const { user } = useAuth();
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

  const handleCheckoutSuccess = (orderId, billDetails) => {
    setTrackedOrderId(orderId);
    if (billDetails) {
      setLatestBill(billDetails);
      setShowBill(true);
    } else {
      setShowTracking(true);
    }
  };

  if (!user) {
    return <LandingLogin onAdminSuccess={() => setShowAdmin(true)} />;
  }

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
      />

      {/* Hero Showcase Section (Compact & Modern) */}
      <section style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)', padding: '1.75rem 0 1.5rem 0', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
          
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#ffffff', padding: '0.25rem 0.65rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '700', color: '#047857', marginBottom: '0.75rem', boxShadow: '0 2px 6px rgba(16,185,129,0.12)' }}>
              <Sparkles size={13} color="#10b981" />
              <span>HYPERLOCAL ORGANIC GROCERY PLATFORM</span>
            </div>

            <h1 style={{ fontSize: '2.1rem', fontWeight: '800', lineHeight: 1.15, color: '#064e3b', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
              Fresh, Pure Groceries <br />
              <span style={{ color: '#059669', background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Delivered in 10 Mins.
              </span>
            </h1>

            <p style={{ fontSize: '0.925rem', color: '#334155', marginBottom: '1.25rem', maxWidth: '440px', lineHeight: 1.5 }}>
              Directly harvested from local verified farms. Chemical-free greens, hormone-free A2 dairy, and bakery items at farm-direct prices.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  const el = document.getElementById('catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn btn-primary"
                style={{ padding: '0.65rem 1.25rem', fontSize: '0.9rem' }}
              >
                <span>Shop Fresh Catalog</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => setShowRecipes(true)}
                className="btn btn-outline"
                style={{ padding: '0.65rem 1.15rem', fontSize: '0.9rem', background: '#ffffff' }}
              >
                <span>Browse 90+ Recipes</span>
              </button>
            </div>

            {/* Feature Perks */}
            <div style={{ display: 'flex', gap: '1.25rem', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(16,185,129,0.2)' }}>
              <div>
                <div style={{ fontWeight: '800', fontSize: '1.05rem', color: '#064e3b' }}>10 Mins</div>
                <div style={{ fontSize: '0.72rem', color: '#475569' }}>Fast Delivery</div>
              </div>
              <div style={{ borderLeft: '1px solid rgba(16,185,129,0.2)' }} />
              <div>
                <div style={{ fontWeight: '800', fontSize: '1.05rem', color: '#064e3b' }}>100% Pure</div>
                <div style={{ fontSize: '0.72rem', color: '#475569' }}>A2 Certified</div>
              </div>
              <div style={{ borderLeft: '1px solid rgba(16,185,129,0.2)' }} />
              <div>
                <div style={{ fontWeight: '800', fontSize: '1.05rem', color: '#064e3b' }}>Zero Extra</div>
                <div style={{ fontSize: '0.72rem', color: '#475569' }}>Free delivery &gt;₹199</div>
              </div>
            </div>
          </motion.div>

          {/* Right Visual Floating Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}
          >
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.15rem',
              boxShadow: '0 12px 28px rgba(5, 150, 105, 0.1)',
              border: '1px solid rgba(255,255,255,0.85)',
              width: '100%',
              maxWidth: '360px',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#059669', background: '#ecfdf5', padding: '0.2rem 0.5rem', borderRadius: '9999px' }}>
                  🔥 Farm Harvested
                </span>
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Verified Fresh</span>
              </div>

              <div style={{ height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '12px', marginBottom: '0.75rem' }}>
                <img
                  src={assetUrl('/image/spinach.png')}
                  alt="Organic Harvest"
                  style={{ maxHeight: '125px', objectFit: 'contain', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.08))' }}
                  onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0f172a' }}>Organic Spinach & Greens</h3>
                  <p style={{ fontSize: '0.72rem', color: '#64748b' }}>Harvested 5:00 AM • Nashik</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#059669' }}>₹35</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', textDecoration: 'line-through' }}>₹48</div>
                </div>
              </div>

              <button
                onClick={() => {
                  addToCart(FALLBACK_PRODUCTS[0], 1);
                  setIsCartOpen(true);
                }}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.75rem', padding: '0.55rem', fontSize: '0.85rem' }}
              >
                Quick Add to Basket
              </button>
            </div>
          </motion.div>

        </div>
      </section>

      {/* Main Catalog Section */}
      <main id="catalog-section" className="container" style={{ flex: 1, padding: '1.75rem 1.25rem 2.5rem 1.25rem' }}>
        
        {/* Curated Special Rows (Daily Fresh, Trending Items, Daily Offers) */}
        {activeCategory === 'all' && !searchQuery && (
          <FeaturedCurations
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

      {/* Footer (Compact & Neat) */}
      <footer style={{ background: '#0f172a', color: '#94a3b8', padding: '1.75rem 0 1.25rem 0', marginTop: 'auto' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'white', marginBottom: '0.2rem' }}>
                Fresh<span style={{ color: '#10b981' }}>Mart</span>
              </div>
              <p style={{ fontSize: '0.78rem', maxWidth: '300px', lineHeight: 1.4, margin: 0 }}>
                Hyperlocal fresh produce & organic grocery network.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem' }}>
              <a href="#catalog-section" style={{ color: '#94a3b8', textDecoration: 'none' }}>Catalog</a>
              <span onClick={() => setShowRecipes(true)} style={{ cursor: 'pointer', color: '#94a3b8' }}>90+ Recipes</span>
              <span onClick={() => setShowTracking(true)} style={{ cursor: 'pointer', color: '#94a3b8' }}>Live Tracking</span>
              <span onClick={() => setShowAdmin(true)} style={{ color: '#10b981', cursor: 'pointer', fontWeight: '700' }}>Admin ERP ↗</span>
            </div>

            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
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
