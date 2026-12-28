import React from 'react';
import { ChevronRight, Flame, Sparkles, Tag, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function FeaturedCurations({
  dailyFreshItems = [],
  trendingItems = [],
  dailyOffers = [],
  onSelectCategory,
  onQuickView
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', marginBottom: '2.5rem' }}>
      
      {/* 1. Daily Fresh Section */}
      <section style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px -4px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(16,185,129,0.15)' }}>
              <Sparkles size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                  Daily Fresh Farm Picks
                </h3>
                <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.7rem', fontWeight: '700', padding: '0.2rem 0.5rem', borderRadius: '9999px' }}>
                  Harvested Today
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                Handpicked 5:00 AM organic produce, zero cold-storage holding
              </p>
            </div>
          </div>

          <button
            onClick={() => onSelectCategory && onSelectCategory('vegetable')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#059669',
              fontSize: '0.82rem',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              cursor: 'pointer',
              padding: '0.35rem 0.6rem',
              borderRadius: '8px',
              transition: 'all 0.2s'
            }}
          >
            <span>See All Farm Fresh</span>
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Horizontal Scroll Grid / Responsive Grid */}
        <div className="product-grid">
          {dailyFreshItems.slice(0, 6).map((product) => (
            <ProductCard key={product.id || product._id || product.name} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </section>

      {/* 2. Trending Items (Bestsellers & Loved by Customers) */}
      <section style={{ background: '#ffffff', borderRadius: '20px', padding: '1.25rem 1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px -4px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#fff7ed', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(234,88,12,0.15)' }}>
              <Flame size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                  Trending & Top Ordered
                </h3>
                <span style={{ background: '#fff7ed', color: '#ea580c', fontSize: '0.7rem', fontWeight: '700', padding: '0.2rem 0.5rem', borderRadius: '9999px' }}>
                  🔥 Top Rated 4.8★+
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                Most repeated groceries in neighborhood carts this week
              </p>
            </div>
          </div>

          <button
            onClick={() => onSelectCategory && onSelectCategory('all')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ea580c',
              fontSize: '0.82rem',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              cursor: 'pointer',
              padding: '0.35rem 0.6rem',
              borderRadius: '8px',
              transition: 'all 0.2s'
            }}
          >
            <span>Explore Trending</span>
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Product Cards Grid */}
        <div className="product-grid">
          {trendingItems.slice(0, 6).map((product) => (
            <ProductCard key={product.id || product._id || product.name} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </section>

      {/* 3. Daily Different Offers (Flash Super Savers) */}
      <section style={{
        background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 60%, #fef3c7 100%)',
        borderRadius: '20px',
        padding: '1.25rem 1.5rem',
        border: '1px solid #fde68a',
        boxShadow: '0 6px 24px -4px rgba(245,158,11,0.08)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(217,119,6,0.18)' }}>
              <Tag size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#78350f', margin: 0, letterSpacing: '-0.02em' }}>
                  Daily Fresh Deals & Steals
                </h3>
                <span style={{ background: '#d97706', color: 'white', fontSize: '0.7rem', fontWeight: '800', padding: '0.2rem 0.55rem', borderRadius: '9999px', letterSpacing: '0.04em' }}>
                  UP TO 25% OFF
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#92400e', margin: '0.15rem 0 0 0' }}>
                Exclusive flash markdown discounts refreshed every 24 hours
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ background: '#ffffff', border: '1px solid #fcd34d', padding: '0.25rem 0.65rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', color: '#b45309' }}>
              ⚡ Expires at Midnight
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="product-grid">
          {dailyOffers.slice(0, 6).map((product) => (
            <ProductCard key={product.id || product._id || product.name} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </section>

    </div>
  );
}
