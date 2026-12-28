import React, { useState } from 'react';
import { Plus, Minus, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';
import { getProductImageUrl, NEUTRAL_PLACEHOLDER } from '../data/productImages';

export default function ProductCard({ product, onQuickView }) {
  const { cart, addToCart, updateQuantity } = useCart();
  const [imgLoaded, setImgLoaded] = useState(false);

  const variants = Array.isArray(product.variants) && product.variants.length > 0
    ? product.variants
    : [{
        id: product.id || product._id || product.name,
        label: 'Standard',
        price: Number(product.price) || 0,
        mrp: product.oldPrice && Number(product.oldPrice) > Number(product.price) ? Number(product.oldPrice) : null,
        unit: product.unit || '/ unit',
        stock: product.stock ?? 50,
        offer: product.offer || '',
      }];

  const [selectedVariantId, setSelectedVariantId] = useState(
    variants.length === 1 ? variants[0].id : null
  );

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) || null;
  const activeVariantForCart = selectedVariant || variants[0];
  const baseId = product.id || product._id || product.name;
  const cartKey = `${baseId}::${activeVariantForCart.id}`;
  const inCartItem = cart.find((item) => (item.cartKey || item.id || item._id || item.name) === cartKey);
  const qty = inCartItem ? inCartItem.quantity : 0;
  const imgSrc = product.imageUrl || getProductImageUrl(product);
  const displayName = product.baseName || product.name;
  const minPrice = product.minPrice ?? Math.min(...variants.map((v) => v.price));
  const displayedPrice = selectedVariant ? selectedVariant.price : minPrice;
  const displayedMrp = selectedVariant ? selectedVariant.mrp : null;
  const displayedUnit = selectedVariant ? selectedVariant.unit : (variants.length > 1 ? `${variants.length} pack options` : variants[0].unit);

  // Compute discount percentage for selected variant
  const discountPercent = displayedMrp && displayedMrp > displayedPrice
    ? Math.round(((displayedMrp - displayedPrice) / displayedMrp) * 100)
    : null;
  const activeOffer = selectedVariant ? selectedVariant.offer : product.offer;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -6 }}
      style={{
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #f1f5f9',
        boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        position: 'relative',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* Top Badges */}
      <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between', zIndex: 10, pointerEvents: 'none' }}>
        {discountPercent ? (
          <span style={{ background: '#ef4444', color: 'white', fontSize: '0.7rem', fontWeight: '800', padding: '0.2rem 0.5rem', borderRadius: '6px', boxShadow: '0 2px 6px rgba(239, 68, 68, 0.3)' }}>
            {discountPercent}% OFF
          </span>
        ) : activeOffer ? (
          <span style={{ background: '#10b981', color: 'white', fontSize: '0.7rem', fontWeight: '800', padding: '0.2rem 0.5rem', borderRadius: '6px' }}>
            {activeOffer}
          </span>
        ) : <div />}

        {product.rating && (
          <div style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(4px)', padding: '0.2rem 0.45rem', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', fontWeight: '700', color: '#1f2937', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            <span>{product.rating}</span>
          </div>
        )}
      </div>

      {/* Image Area */}
      <div
        onClick={() => onQuickView && onQuickView(product)}
        style={{
          aspectRatio: '1 / 1',
          width: '100%',
          background: imgLoaded
            ? '#f8fafc'
            : 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <img
          src={imgSrc}
          alt={displayName}
          width={300}
          height={300}
          loading="lazy"
          decoding="async"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: imgLoaded ? 1 : 0,
            transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease',
          }}
          onLoad={() => setImgLoaded(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.06)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = NEUTRAL_PLACEHOLDER;
            setImgLoaded(true);
          }}
        />
      </div>

      {/* Product Content Details */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
          {product.category} {product.origin ? `• ${product.origin}` : ''}
        </div>

        <h3
          onClick={() => onQuickView && onQuickView(product)}
          style={{
            fontSize: '0.95rem',
            fontWeight: '700',
            color: '#0f172a',
            marginBottom: '0.4rem',
            lineHeight: 1.35,
            minHeight: '2.7em',
            cursor: 'pointer',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
          title={displayName}
        >
          {displayName}
        </h3>

        <div
          style={{
            fontSize: '0.8rem',
            color: '#64748b',
            marginBottom: '0.5rem',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          title={displayedUnit}
        >
          {displayedUnit}
        </div>

        {/* Variant Selector Chips */}
        {variants.length > 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '0.65rem' }}>
            {variants.map((v) => {
              const isSelected = selectedVariantId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(isSelected ? null : v.id)}
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: '700',
                    padding: '2px 7px',
                    borderRadius: '6px',
                    border: isSelected ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                    background: isSelected ? '#ecfdf5' : '#f8fafc',
                    color: isSelected ? '#059669' : '#475569',
                    cursor: 'pointer',
                    lineHeight: 1.4,
                  }}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Pricing and Action row */}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid #f8fafc' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', flexWrap: 'wrap' }}>
              {!selectedVariant && variants.length > 1 && (
                <span style={{ fontSize: '0.72rem', fontWeight: '600', color: '#64748b' }}>from</span>
              )}
              <span style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a' }}>
                ₹{displayedPrice}
              </span>
              {displayedMrp && displayedMrp > displayedPrice && (
                <span style={{ fontSize: '0.825rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                  ₹{displayedMrp}
                </span>
              )}
            </div>
          </div>

          {/* Add to Cart or Stepper Controls */}
          {qty === 0 ? (
            <motion.button
              type="button"
              aria-label={`Add ${displayName} to cart`}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                if (!selectedVariant && variants.length > 1) {
                  setSelectedVariantId(activeVariantForCart.id);
                }
                addToCart(product, 1, activeVariantForCart);
              }}
              style={{
                background: '#ecfdf5',
                color: '#059669',
                border: '1.5px solid #10b981',
                borderRadius: '8px',
                padding: '0.45rem 0.9rem',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#10b981';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ecfdf5';
                e.currentTarget.style.color = '#059669';
              }}
            >
              <Plus size={15} />
              <span>ADD</span>
            </motion.button>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: '#10b981',
                borderRadius: '8px',
                color: 'white',
                fontWeight: '700',
                fontSize: '0.85rem',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.4)',
              }}
            >
              <button
                type="button"
                aria-label={`Decrease ${displayName} quantity`}
                onClick={() => updateQuantity(cartKey, -1)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  padding: '0.45rem 0.6rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Minus size={14} />
              </button>
              <span style={{ padding: '0 0.5rem', minWidth: '20px', textAlign: 'center' }}>
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Increase ${displayName} quantity`}
                onClick={() => updateQuantity(cartKey, 1)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  padding: '0.45rem 0.6rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Plus size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
