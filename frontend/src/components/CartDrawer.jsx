import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl, assetUrl } from '../config/runtime';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const HUB_LAT = 19.1290;
const HUB_LNG = 72.8940;
const MAX_DELIVERY_RADIUS_KM = 15;

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function CartDrawer({ onCheckoutSuccess }) {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    discountAmount,
    deliveryFee,
    grandTotal,
    discountCode,
    applyCoupon,
  } = useCart();
  const { user, token } = useAuth();

  const [inputCode, setInputCode] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState('');
  const checkoutKeyRef = useRef('');

  // Destination address & draggable confirm-pin state
  const [deliveryAddress, setDeliveryAddress] = useState(() => user?.address || 'Hiranandani Gardens, Powai, Mumbai');
  const [destLat, setDestLat] = useState(19.1176);
  const [destLng, setDestLng] = useState(72.9060);
  const [geocoding, setGeocoding] = useState(false);
  const [geoMsg, setGeoMsg] = useState('');
  const pinMapRef = useRef(null);
  const pinMapInstanceRef = useRef(null);
  const pinMarkerRef = useRef(null);

  useEffect(() => {
    checkoutKeyRef.current = '';
  }, [cart, discountCode, deliveryAddress, destLat, destLng]);

  const distanceFromHubKm = haversineKm(HUB_LAT, HUB_LNG, destLat, destLng);
  const isInsideZone = distanceFromHubKm <= MAX_DELIVERY_RADIUS_KM;
  const estimatedDeliveryMinutes = Math.max(10, Math.round(distanceFromHubKm * 4 + 8));

  useEffect(() => {
    if (!isCartOpen || cart.length === 0) {
      if (pinMapInstanceRef.current) {
        pinMapInstanceRef.current.remove();
        pinMapInstanceRef.current = null;
        pinMarkerRef.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      if (!pinMapRef.current) return;
      if (!pinMapInstanceRef.current) {
        const map = L.map(pinMapRef.current, {
          center: [destLat, destLng],
          zoom: 15,
          zoomControl: true,
          attributionControl: false,
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
        const pinIcon = L.divIcon({
          className: 'checkout-pin-icon',
          html: '<div style="background:#ef4444;color:#fff;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.3);font-size:14px;">📍</div>',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        const marker = L.marker([destLat, destLng], { draggable: true, icon: pinIcon }).addTo(map);
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          setDestLat(Number(pos.lat.toFixed(6)));
          setDestLng(Number(pos.lng.toFixed(6)));
          setGeoMsg('Pin adjusted. Confirm location before placing order.');
        });
        pinMapInstanceRef.current = map;
        pinMarkerRef.current = marker;
        setTimeout(() => map.invalidateSize(), 120);
      } else {
        pinMapInstanceRef.current.setView([destLat, destLng], 15);
        pinMarkerRef.current?.setLatLng([destLat, destLng]);
        pinMapInstanceRef.current.invalidateSize();
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [isCartOpen, cart.length, destLat, destLng]);

  const handleGeocodeAddress = async () => {
    if (!deliveryAddress.trim()) return;
    setGeocoding(true);
    setGeoMsg('');
    try {
      const res = await fetch(apiUrl(`/api/geocode?q=${encodeURIComponent(deliveryAddress)}`), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDestLat(Number(data.lat));
        setDestLng(Number(data.lng));
        const etaNote = data.estimatedDeliveryMinutes ? ` • Est. ~${data.estimatedDeliveryMinutes} mins` : '';
        setGeoMsg(data.inDeliveryArea ? `Located (${data.distanceKm} km from hub${etaNote}). Drag pin to fine-tune.` : `Located ${data.distanceKm} km away — outside ${data.maxRadiusKm} km zone.`);
      } else {
        setGeoMsg(data.message || 'Address not found. Drag the pin manually.');
      }
    } catch {
      setGeoMsg('Could not reach geocoder. Drag the pin manually.');
    } finally {
      setGeocoding(false);
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!inputCode) return;
    const res = await applyCoupon(inputCode);
    setCouponMsg(res);
    if (res.success) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || !isInsideZone) return;
    setIsOrdering(true);
    setOrderError('');

    const snapshotItems = [...cart];
    const snapshotSubtotal = subtotal;
    const snapshotDiscount = discountAmount;
    const snapshotDiscountCode = discountCode;
    const snapshotDeliveryFee = deliveryFee;
    const snapshotGrandTotal = grandTotal;
    const customerInfo = {
      name: user?.name || "Valued Shopper",
      email: user?.email || "customer@freshmart.com",
      phone: user?.phone || "",
      address: deliveryAddress
    };

    if (!checkoutKeyRef.current) {
      checkoutKeyRef.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    const idempotencyKey = checkoutKeyRef.current;

    const sendOrderRequest = async (payload) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      try {
        return await fetch(apiUrl('/api/orders'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
      } finally {
        clearTimeout(timeoutId);
      }
    };

    try {
      // Send real order request with exact variant ID & idempotency key
      const payload = {
        customer: customerInfo,
        deliveryAddress,
        dest_lat: destLat,
        dest_lng: destLng,
        deliveryCoordinates: { lat: destLat, lng: destLng },
        couponCode: snapshotDiscountCode || '',
        clientOrderKey: idempotencyKey,
        items: snapshotItems.map(item => ({
          productId: item.variantId || item._id || item.id || "prod-item",
          name: item.baseName || item.name,
          price: Number(item.price),
          quantity: item.quantity,
          image: item.image
        })),
        paymentMethod: "cash_on_delivery"
      };

      let res;
      try {
        res = await sendOrderRequest(payload);
      } catch {
        // Safe idempotent retry once on transient network drop
        res = await sendOrderRequest(payload);
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        setOrderError(data.message || 'Order could not be placed. Please check your address or items.');
        setIsOrdering(false);
        return;
      }

      // Trigger celebratory confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      const orderId = data.order?.orderId || data.order?._id || data.orderId;
      const invoiceNo = `INV-${Math.floor(100000 + Math.random() * 900000)}`;

      const serverPricing = data.pricing || {};
      const billDetails = {
        invoiceNo,
        orderId,
        estimatedDeliveryMinutes: data.order?.estimatedDeliveryMinutes ?? estimatedDeliveryMinutes,
        status: data.order?.status || 'Confirmed',
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        customer: customerInfo,
        items: snapshotItems,
        subtotal: serverPricing.subtotal ?? snapshotSubtotal,
        discountAmount: serverPricing.discountAmount ?? snapshotDiscount,
        discountCode: serverPricing.code ?? snapshotDiscountCode,
        deliveryFee: serverPricing.deliveryFee ?? snapshotDeliveryFee,
        gstAmount: Math.round((serverPricing.subtotal ?? snapshotSubtotal) * 0.05),
        grandTotal: serverPricing.totalAmount ?? data.order?.totalAmount ?? snapshotGrandTotal,
        paymentMethod: "Cash on Delivery (COD)"
      };

      checkoutKeyRef.current = '';
      clearCart();
      setIsCartOpen(false);

      if (onCheckoutSuccess) {
        onCheckoutSuccess(orderId, billDetails);
      }
    } catch {
      setOrderError('Network error while placing your order. Your cart is safe — please tap Place Order again.');
    } finally {
      setIsOrdering(false);
    }
  };

  if (!isCartOpen) return null;

  return (
    <AnimatePresence>
      <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', justifyContent: 'flex-end' }}>
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartOpen(false)}
          style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)' }}
        />

        {/* Drawer slide-in panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '440px',
            height: '100%',
            background: '#ffffff',
            boxShadow: '-10px 0 30px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
          }}
        >
          {/* Header */}
          <div style={{ padding: '1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>My Fresh Basket</h2>
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {cart.length} {cart.length === 1 ? 'unique item' : 'unique items'}
              </p>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Cart Item List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>Your basket is empty</h3>
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>Add farm-fresh produce and artisanal groceries to get delivered in 10 minutes!</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cart.map((item) => {
                  const id = item._id || item.id || item.name;
                  return (
                    <div
                      key={id}
                      style={{
                        display: 'flex',
                        gap: '0.85rem',
                        padding: '0.85rem',
                        borderRadius: '12px',
                        background: '#f8fafc',
                        border: '1px solid #f1f5f9',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={assetUrl(item.image || '/image/freshmart-logo.svg')}
                        alt={item.name}
                        style={{ width: '56px', height: '56px', objectFit: 'contain', borderRadius: '8px', background: 'white', padding: '4px' }}
                        onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </h4>
                        <div style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: '700' }}>
                          ₹{item.price} {item.unit ? <span style={{ color: '#94a3b8', fontWeight: '400' }}>{item.unit}</span> : ''}
                        </div>
                      </div>

                      {/* Stepper */}
                      <div style={{ display: 'flex', alignItems: 'center', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <button
                          onClick={() => updateQuantity(id, -1)}
                          style={{ background: 'none', border: 'none', padding: '0.35rem 0.5rem', cursor: 'pointer', color: '#475569' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', minWidth: '18px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(id, 1)}
                          style={{ background: 'none', border: 'none', padding: '0.35rem 0.5rem', cursor: 'pointer', color: '#10b981' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.4rem' }}
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer & Checkout Area */}
          {cart.length > 0 && (
            <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid #e2e8f0', background: '#ffffff', overflowY: 'auto', maxHeight: '58vh' }}>
              {/* Delivery Address + Draggable Confirm-Pin */}
              <div style={{ marginBottom: '0.85rem', padding: '0.65rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.35rem' }}>
                  <MapPin size={14} color="#10b981" /> Delivery Address & Confirm Pin
                </label>
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.45rem' }}>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter street, area, city..."
                    style={{ flex: 1, padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.78rem' }}
                  />
                  <button
                    type="button"
                    onClick={handleGeocodeAddress}
                    disabled={geocoding}
                    className="btn btn-outline"
                    style={{ padding: '0.4rem 0.65rem', fontSize: '0.75rem' }}
                  >
                    {geocoding ? '...' : 'Locate'}
                  </button>
                </div>
                <div ref={pinMapRef} style={{ height: '130px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1', position: 'relative', zIndex: 1, isolation: 'isolate' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.35rem', fontSize: '0.7rem', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span style={{ color: isInsideZone ? '#047857' : '#dc2626', fontWeight: '700' }}>
                    {isInsideZone
                      ? `Inside zone (${distanceFromHubKm.toFixed(1)} km) • Est. ~${estimatedDeliveryMinutes} mins`
                      : `Outside ${MAX_DELIVERY_RADIUS_KM} km zone (${distanceFromHubKm.toFixed(1)} km)`}
                  </span>
                  <span style={{ color: '#64748b' }}>{destLat.toFixed(4)}, {destLng.toFixed(4)}</span>
                </div>
                {geoMsg && <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '0.2rem' }}>{geoMsg}</div>}
              </div>

              {orderError && (
                <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: '600', marginBottom: '0.75rem' }}>
                  {orderError}
                </div>
              )}

              {/* Promo code application */}
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Tag size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder="Enter FRESH50 or FRESH20"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.5rem 0.5rem 2.25rem',
                      borderRadius: '8px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '0.85rem',
                      outline: 'none',
                      textTransform: 'uppercase',
                    }}
                  />
                </div>
                <button type="submit" className="btn btn-outline" style={{ padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}>
                  Apply
                </button>
              </form>

              {couponMsg && (
                <div style={{ fontSize: '0.78rem', color: couponMsg.success ? '#059669' : '#dc2626', marginBottom: '0.75rem', fontWeight: '600' }}>
                  {couponMsg.message}
                </div>
              )}

              {/* Bill summary breakdown */}
              <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: '600' }}>
                    <span>Promo Savings ({discountCode})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Express Delivery {isInsideZone ? `(~${estimatedDeliveryMinutes} mins)` : ''}</span>
                  <span>{deliveryFee === 0 ? <strong style={{ color: '#10b981' }}>FREE</strong> : `₹${deliveryFee}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem', fontWeight: '800', fontSize: '1.05rem', color: '#0f172a' }}>
                  <span>To Pay</span>
                  <span style={{ color: '#10b981' }}>₹{grandTotal}</span>
                </div>
              </div>

              {/* Checkout Trigger */}
              <button
                onClick={handleCheckout}
                disabled={isOrdering || !isInsideZone}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', opacity: isOrdering || !isInsideZone ? 0.6 : 1 }}
              >
                {isOrdering ? (
                  <span>Dispatching Order...</span>
                ) : (
                  <>
                    <span>Place Order • ₹{grandTotal}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginTop: '0.6rem', fontSize: '0.72rem', color: '#64748b' }}>
                <ShieldCheck size={14} color="#10b981" />
                <span>100% Contactless Delivery • Cash on Delivery / UPI Available</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
