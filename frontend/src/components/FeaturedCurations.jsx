import React from 'react';
import { ChevronRight, Flame, Sparkles, Tag, ArrowRight, History } from 'lucide-react';
import ProductCard from './ProductCard';

export default function FeaturedCurations({
  personalizedItems = [],
  favoriteCategories = [],
  dailyFreshItems = [],
  trendingItems = [],
  dailyOffers = [],
  onSelectCategory,
  onQuickView
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>

      {/* 0. Personalized AI Picks Based on Customer's Order History */}
      {personalizedItems.length > 0 && (
        <section
          className="fm-curation-card"
          style={{
            background: 'linear-gradient(135deg, #ecfdf5 0%, #ffffff 65%, #f0fdf4 100%)',
            border: '1px solid #a7f3d0',
          }}
        >
          <div className="fm-curation-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: '1 1 220px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#10b981', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(16,185,129,0.22)', flexShrink: 0 }}>
                <History size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: 'clamp(1rem, 3.2vw, 1.25rem)', fontWeight: '800', color: '#064e3b', margin: 0, letterSpacing: '-0.02em' }}>
                    Picked From Your Past Orders
                  </h3>
                  <span style={{ background: '#059669', color: '#ffffff', fontSize: '0.68rem', fontWeight: '700', padding: '0.16rem 0.48rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
                    AI Order History Picks
                  </span>
                </div>
                <p style={{ fontSize: '0.74rem', color: '#047857', margin: '0.15rem 0 0 0' }}>
                  {favoriteCategories.length > 0
                    ? `Smart reorder & in-stock picks from your ${favoriteCategories.slice(0, 2).join(' & ')} orders`
                    : 'In-stock favorites from your previous FreshMart orders'}
                </p>
              </div>
            </div>
          </div>

          <div className="product-grid">
            {personalizedItems.slice(0, 6).map((product) => (
              <ProductCard key={product.id || product._id || product.name} product={product} onQuickView={onQuickView} />
            ))}
          </div>
        </section>
      )}
      
      {/* 1. Daily Fresh Section */}
      <section className="fm-curation-card">
        <div className="fm-curation-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: '1 1 220px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(16,185,129,0.15)', flexShrink: 0 }}>
              <Sparkles size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 'clamp(1rem, 3.2vw, 1.25rem)', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                  Daily Fresh Farm Picks
                </h3>
                <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.68rem', fontWeight: '700', padding: '0.16rem 0.48rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
                  Harvested Today
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                Handpicked 5:00 AM organic produce, zero cold-storage holding
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategory && onSelectCategory('vegetable')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#059669',
              fontSize: '0.8rem',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.2rem',
              cursor: 'pointer',
              padding: '0.25rem 0.4rem',
              borderRadius: '8px',
              whiteSpace: 'nowrap',
            }}
          >
            <span>See All</span>
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="product-grid">
          {dailyFreshItems.slice(0, 6).map((product) => (
            <ProductCard key={product.id || product._id || product.name} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </section>

      {/* 2. Trending Items (Bestsellers & Loved by Customers) */}
      <section className="fm-curation-card">
        <div className="fm-curation-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: '1 1 220px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#fff7ed', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(234,88,12,0.15)', flexShrink: 0 }}>
              <Flame size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 'clamp(1rem, 3.2vw, 1.25rem)', fontWeight: '800', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                  Trending &amp; Top Ordered
                </h3>
                <span style={{ background: '#fff7ed', color: '#ea580c', fontSize: '0.68rem', fontWeight: '700', padding: '0.16rem 0.48rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
                  🔥 Top Rated 4.8★+
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                Most repeated groceries in neighborhood carts this week
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategory && onSelectCategory('all')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ea580c',
              fontSize: '0.8rem',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.2rem',
              cursor: 'pointer',
              padding: '0.25rem 0.4rem',
              borderRadius: '8px',
              whiteSpace: 'nowrap',
            }}
          >
            <span>Explore</span>
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="product-grid">
          {trendingItems.slice(0, 6).map((product) => (
            <ProductCard key={product.id || product._id || product.name} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </section>

      {/* 3. Daily Different Offers (Flash Super Savers) */}
      <section
        className="fm-curation-card"
        style={{
          background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 60%, #fef3c7 100%)',
          border: '1px solid #fde68a',
          boxShadow: '0 6px 24px -4px rgba(245,158,11,0.08)'
        }}
      >
        <div className="fm-curation-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: '1 1 220px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(217,119,6,0.18)', flexShrink: 0 }}>
              <Tag size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 'clamp(1rem, 3.2vw, 1.25rem)', fontWeight: '800', color: '#78350f', margin: 0, letterSpacing: '-0.02em' }}>
                  Daily Fresh Deals &amp; Steals
                </h3>
                <span style={{ background: '#d97706', color: 'white', fontSize: '0.68rem', fontWeight: '800', padding: '0.16rem 0.5rem', borderRadius: '9999px', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                  UP TO 25% OFF
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: '#92400e', margin: '0.15rem 0 0 0' }}>
                Exclusive flash markdown discounts refreshed every 24 hours
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ background: '#ffffff', border: '1px solid #fcd34d', padding: '0.22rem 0.58rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: '700', color: '#b45309', whiteSpace: 'nowrap' }}>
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
