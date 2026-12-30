import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiUrl, assetUrl } from '../config/runtime';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('freshmart_react_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  useEffect(() => {
    localStorage.setItem('freshmart_react_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1, variant = null) => {
    if (!product || product.inStock === false) {
      return false;
    }
    if (product.stock !== undefined && Number(product.stock) <= 0) {
      return false;
    }
    const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
    setCart((prev) => {
      const baseId = product.id || product._id || product.name;
      const activeVariant = variant || (Array.isArray(product.variants) && product.variants.length > 0 ? product.variants[0] : null);
      const variantId = activeVariant ? activeVariant.id : null;
      const cartKey = variantId ? `${baseId}::${variantId}` : baseId;
      const itemName = activeVariant && activeVariant.label && activeVariant.label !== 'Standard'
        ? `${product.baseName || product.name} (${activeVariant.label})`
        : (product.baseName || product.name);
      const itemPrice = activeVariant ? Number(activeVariant.price) : Number(product.price);
      const itemUnit = activeVariant ? activeVariant.unit : product.unit;
      const itemImage = assetUrl(product.imageUrl || product.image);

      const existing = prev.find((item) => (item.cartKey || item._id || item.id || item.name) === cartKey);
      if (existing) {
        return prev.map((item) =>
          (item.cartKey || item._id || item.id || item.name) === cartKey
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }
      return [
        ...prev,
        {
          ...product,
          name: itemName,
          price: itemPrice,
          unit: itemUnit,
          image: itemImage,
          variantId,
          variantLabel: activeVariant ? activeVariant.label : 'Standard',
          cartKey,
          quantity: safeQty,
        },
      ];
    });
    return true;
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => (item.cartKey || item._id || item.id || item.name) !== id));
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if ((item.cartKey || item._id || item.id || item.name) === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0);
  const [serverTotals, setServerTotals] = useState(null);

  const clearCart = () => {
    setCart([]);
    setAppliedDiscount(0);
    setDiscountCode('');
    setServerTotals(null);
  };

  // Re-validate coupon with server whenever subtotal changes
  useEffect(() => {
    if (!discountCode || subtotal === 0) {
      setServerTotals(null);
      return;
    }
    let cancelled = false;
    fetch(apiUrl('/api/coupons/validate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: discountCode, subtotal }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.success) {
          setServerTotals(data);
        } else {
          setServerTotals(null);
          setDiscountCode('');
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [subtotal, discountCode]);

  const applyCoupon = async (code) => {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) return { success: false, message: 'Enter a promo code.' };
    try {
      const res = await fetch(apiUrl('/api/coupons/validate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode, subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDiscountCode(data.code);
        setAppliedDiscount(data.discountAmount);
        setServerTotals(data);
        return { success: true, message: data.message };
      }
      return { success: false, message: data.message || 'Invalid promo code.' };
    } catch {
      return { success: false, message: 'Could not validate coupon with server.' };
    }
  };

  const discountAmount = serverTotals ? Number(serverTotals.discountAmount) : 0;
  const deliveryFee = serverTotals ? Number(serverTotals.deliveryFee) : (subtotal > 199 || subtotal === 0 ? 0 : 25);
  const grandTotal = serverTotals ? Number(serverTotals.totalAmount) : Math.max(0, subtotal + deliveryFee);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        discountCode,
        appliedDiscount,
        applyCoupon,
        subtotal,
        discountAmount,
        deliveryFee,
        grandTotal,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
