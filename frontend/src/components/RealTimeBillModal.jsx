import React, { useRef } from 'react';
import { 
  Receipt, 
  Download, 
  Printer, 
  Share2, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Tag, 
  PhoneCall, 
  Percent, 
  X,
  CreditCard,
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RealTimeBillModal({
  isOpen,
  onClose,
  billData,
  onTrackOrder
}) {
  const receiptRef = useRef(null);

  if (!isOpen || !billData) return null;

  const {
    invoiceNo = `INV-${Math.floor(100000 + Math.random() * 900000)}`,
    orderId = `FM-${Math.floor(100000 + Math.random() * 900000)}`,
    date = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }),
    time = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    }),
    customer = {
      name: 'Valued Shopper',
      email: 'customer@freshmart.com',
      phone: '+91 98765 43210',
      address: 'Powai, Mumbai - 400076'
    },
    items = [],
    subtotal = 0,
    discountAmount = 0,
    discountCode = '',
    gstAmount = 0,
    deliveryFee = 0,
    grandTotal = 0,
    paymentMethod = 'Cash on Delivery (COD)',
    estimatedDeliveryMinutes = null
  } = billData;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `FreshMart Invoice #${invoiceNo}`,
          text: `FreshMart Tax Invoice #${invoiceNo} for Order #${orderId} (Total: ₹${grandTotal})`,
          url: window.location.href
        });
      } catch (err) {
        // User cancelled or unsupported
      }
    } else {
      navigator.clipboard?.writeText(
        `FreshMart Invoice #${invoiceNo} | Order #${orderId} | Total: ₹${grandTotal}`
      );
      alert('Invoice summary copied to clipboard!');
    }
  };

  return (
    <AnimatePresence>
      <div 
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(8px)',
          padding: '1rem',
          overflowY: 'auto'
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25 }}
          style={{
            background: '#ffffff',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '540px',
            boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.35)',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '92vh'
          }}
        >
          {/* Header Action Bar */}
          <div 
            style={{
              padding: '1rem 1.5rem',
              borderBottom: '1px solid #f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#fafafa'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div 
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                }}
              >
                <Receipt size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#0f172a' }}>
                  Live Tax Invoice & Bill
                </h3>
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Generated in Real-Time &bull; Verified
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={handlePrint}
                title="Print / Save PDF"
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0.45rem 0.65rem',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  color: '#334155',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  cursor: 'pointer'
                }}
              >
                <Printer size={15} color="#059669" />
                <span>Print</span>
              </button>

              <button
                onClick={handleShare}
                title="Share Invoice"
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0.45rem 0.65rem',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  color: '#334155',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  cursor: 'pointer'
                }}
              >
                <Share2 size={15} color="#3b82f6" />
              </button>

              <button
                onClick={onClose}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={17} color="#64748b" />
              </button>
            </div>
          </div>

          {/* Printable Thermal Receipt Card Container */}
          <div 
            ref={receiptRef}
            style={{
              padding: '1.5rem',
              overflowY: 'auto',
              flex: 1,
              background: '#ffffff'
            }}
          >
            {/* Store Branding Header */}
            <div style={{ textAlign: 'center', paddingBottom: '1.25rem', borderBottom: '2px dashed #e2e8f0' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '1.4rem', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.03em' }}>
                  Fresh<span style={{ color: '#10b981' }}>Mart</span>
                </span>
                <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.68rem', fontWeight: '800', padding: '0.15rem 0.5rem', borderRadius: '6px' }}>
                  INSTANT 10-MIN
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>
                FreshMart Supermarket Mega Hub &bull; Powai Tech Store #04
              </p>
              <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.74rem', color: '#94a3b8' }}>
                GSTIN: 27AABCF1234F1Z9 &bull; FSSAI Lic: 11521018000452
              </p>
            </div>

            {/* Invoice Meta Grid */}
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '0.75rem',
                padding: '1rem 0',
                borderBottom: '1px solid #f1f5f9',
                fontSize: '0.8rem'
              }}
            >
              <div>
                <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'block' }}>INVOICE NUMBER</span>
                <strong style={{ color: '#0f172a', fontFamily: 'monospace', fontSize: '0.88rem' }}>{invoiceNo}</strong>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'block' }}>ORDER ID</span>
                <strong style={{ color: '#059669', fontFamily: 'monospace', fontSize: '0.88rem' }}>{orderId}</strong>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'block' }}>DATE & TIME</span>
                <span style={{ color: '#334155', fontWeight: '600' }}>{date} at {time}</span>
              </div>
              <div>
                <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'block' }}>PAYMENT &amp; ETA</span>
                <span style={{ color: '#334155', fontWeight: '600' }}>
                  {paymentMethod}{estimatedDeliveryMinutes ? ` • ~${estimatedDeliveryMinutes} mins` : ''}
                </span>
              </div>
            </div>

            {/* Billed To */}
            <div style={{ padding: '0.85rem 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.8rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'block', marginBottom: '0.2rem' }}>BILLED TO</span>
              <div style={{ fontWeight: '700', color: '#0f172a' }}>{customer.name || 'Valued Customer'}</div>
              <div style={{ color: '#64748b', fontSize: '0.76rem' }}>{customer.email || 'customer@freshmart.com'} &bull; {customer.phone || '+91 98765 43210'}</div>
              <div style={{ color: '#64748b', fontSize: '0.74rem', marginTop: '0.15rem' }}>
                <MapPin size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: '-1px' }} />
                {customer.address || 'Powai Sector 4, Mumbai, Maharashtra'}
              </div>
            </div>

            {/* Itemized Table */}
            <div style={{ padding: '1rem 0' }}>
              <div 
                style={{
                  display: 'grid',
                  gridTemplateColumns: '3fr 1fr 1fr 1.2fr',
                  fontSize: '0.72rem',
                  fontWeight: '800',
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  paddingBottom: '0.5rem',
                  borderBottom: '1.5px solid #e2e8f0'
                }}
              >
                <span>Item</span>
                <span style={{ textAlign: 'center' }}>Qty</span>
                <span style={{ textAlign: 'right' }}>Rate</span>
                <span style={{ textAlign: 'right' }}>Amount</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingTop: '0.65rem' }}>
                {items.map((item, idx) => {
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;
                  const itemTotal = qty * price;

                  return (
                    <div 
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '3fr 1fr 1fr 1.2fr',
                        fontSize: '0.82rem',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                        <span style={{ fontWeight: '600', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </span>
                      </div>
                      <span style={{ textAlign: 'center', color: '#475569', fontWeight: '700' }}>
                        x{qty}
                      </span>
                      <span style={{ textAlign: 'right', color: '#64748b' }}>
                        ₹{price}
                      </span>
                      <span style={{ textAlign: 'right', fontWeight: '700', color: '#0f172a' }}>
                        ₹{itemTotal}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Price Breakdown Calculation */}
            <div 
              style={{
                borderTop: '2px dashed #e2e8f0',
                paddingTop: '0.85rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                fontSize: '0.82rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                <span>Item Subtotal</span>
                <span style={{ fontWeight: '600' }}>₹{subtotal}</span>
              </div>

              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: '700' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Tag size={13} /> Coupon Savings ({discountCode})
                  </span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                <span>GST / Taxes (5% Included)</span>
                <span>₹{gstAmount > 0 ? gstAmount : Math.round(subtotal * 0.05)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                <span>10-Minute Express Delivery</span>
                <span>{deliveryFee === 0 ? <strong style={{ color: '#10b981' }}>FREE</strong> : `₹${deliveryFee}`}</span>
              </div>

              <div 
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '2px solid #0f172a',
                  paddingTop: '0.65rem',
                  marginTop: '0.35rem',
                  fontWeight: '900',
                  fontSize: '1.15rem',
                  color: '#0f172a'
                }}
              >
                <span>TOTAL AMOUNT</span>
                <span style={{ color: '#10b981' }}>₹{grandTotal}</span>
              </div>
            </div>

            {/* Verified Badge & Footer Notice */}
            <div 
              style={{
                background: '#f8fafc',
                borderRadius: '12px',
                padding: '0.75rem',
                marginTop: '1.25rem',
                textAlign: 'center',
                border: '1px solid #f1f5f9'
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#059669', fontWeight: '700', fontSize: '0.78rem' }}>
                <ShieldCheck size={16} />
                <span>Digitally Authenticated Tax Invoice</span>
              </div>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.7rem', color: '#94a3b8' }}>
                Thank you for choosing FreshMart! Sourced fresh daily from verified partner farms.
              </p>
            </div>
          </div>

          {/* Bottom Actions */}
          <div 
            style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid #f1f5f9',
              background: '#fafafa',
              display: 'flex',
              gap: '0.75rem'
            }}
          >
            <button
              onClick={() => {
                onClose();
                if (onTrackOrder) onTrackOrder(orderId);
              }}
              className="btn btn-primary"
              style={{
                flex: 1,
                padding: '0.75rem',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem'
              }}
            >
              <span>Track Live Delivery</span>
              <ArrowRight size={17} />
            </button>

            <button
              onClick={onClose}
              className="btn btn-outline"
              style={{
                padding: '0.75rem 1.25rem',
                fontSize: '0.9rem'
              }}
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
