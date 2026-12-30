import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  ShoppingBag,
  Plus,
  Minus,
  RotateCcw,
  ArrowRight,
  Maximize2,
  Minimize2,
  Search,
  Tag,
  Package,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl, assetUrl } from '../config/runtime';

const WELCOME_MESSAGE =
  "Hi! I'm FreshMart's shopping assistant. Ask me about items, prices, stock, offers, delivery, or your orders in English, हिंदी, or ગુજરાતી.";

const QUICK_CHIPS = [
  { label: 'For You', icon: '✨', q: 'Recommend items based on my past orders' },
  { label: 'Offers', icon: '🏷️', q: 'What offers and coupons are available?' },
  { label: 'Healthy Food', icon: '🥗', q: 'Suggest healthy food' },
  { label: 'Delivery ETA', icon: '🕒', q: 'What is the estimated delivery time and fee?' },
  { label: 'My Orders', icon: '📦', q: 'Check my order status' },
  { label: 'हिंदी', icon: '🇮🇳', q: 'aloo aur dahi ka rate batao' },
  { label: 'ગુજરાતી', icon: '🗣️', q: 'bateta ane dahi ketla na che?' },
];

export default function ChatBot({
  onOpenTracking,
  isOpen: controlledIsOpen,
  onToggle: controlledOnToggle,
}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (val) => {
    if (controlledOnToggle) {
      controlledOnToggle(typeof val === 'function' ? val(isOpen) : val);
    } else {
      setInternalIsOpen(val);
    }
  };

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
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
      text: WELCOME_MESSAGE,
      time: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [quantities, setQuantities] = useState({});

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { cart, addToCart, setIsCartOpen, grandTotal, totalItems } = useCart();
  const { token } = useAuth();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const speak = (text) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = String(text || '').replace(/[*#_`]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  };

  const handleQtyChange = (itemId, delta, maxStock = 20) => {
    setQuantities((prev) => {
      const current = prev[itemId] || 1;
      const cap = Math.max(1, Math.min(20, Number(maxStock) || 20));
      const next = Math.max(1, Math.min(cap, current + delta));
      return { ...prev, [itemId]: next };
    });
  };

  const getItemCartQty = (product) => {
    if (!product || !cart || cart.length === 0) return 0;
    const found = cart.find(
      (i) =>
        (i.id && i.id === product.id) ||
        (i._id && i._id === product.id) ||
        (i.name || '').toLowerCase() === (product.name || '').toLowerCase()
    );
    return found ? found.quantity || 1 : 0;
  };

  const handleAddSingleProduct = (product, qty = 1) => {
    const confirmed = addToCart(product, qty);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (!confirmed) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'bot',
          text: `${product?.name || 'This item'} is out of stock and could not be added to your cart.`,
          time: nowTime,
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: 'bot',
        text: `Added ${qty} x ${product.name} (${product.unit}, ₹${product.price * qty}) to your cart. Open Cart to review and place your order.`,
        action: {
          label: 'Open Cart & Checkout',
          onClick: () => setIsCartOpen(true),
        },
        time: nowTime,
      },
    ]);
  };

  const handleSend = async (textToSend) => {
    const query = (textToSend !== undefined ? textToSend : input).trim();
    if (!query || isTyping) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: nowTime,
    };

    const historyPayload = messages
      .slice(-6)
      .map((m) => ({ sender: m.sender, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (textToSend === undefined) setInput('');
    setIsTyping(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: query, history: historyPayload }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        const errText =
          data?.message || "I don't have that information right now. Please contact our staff.";
        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, sender: 'bot', text: errText, time: nowTime },
        ]);
        speak(errText);
        return;
      }

      const displayProducts =
        Array.isArray(data.products) && data.products.length > 0
          ? data.products
          : Array.isArray(data.alternatives)
            ? data.alternatives
            : [];

      const action =
        data.actionType === 'open_tracking' && onOpenTracking
          ? { label: 'Open Live Order Tracker', onClick: () => onOpenTracking() }
          : data.actionType === 'open_cart' && cart.length > 0
            ? { label: 'View Cart & Checkout', onClick: () => setIsCartOpen(true) }
            : null;

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.reply,
          products: displayProducts,
          offers: Array.isArray(data.offers) ? data.offers : [],
          orders: Array.isArray(data.orders) ? data.orders : [],
          action,
          time: nowTime,
        },
      ]);
      speak(data.reply);
    } catch {
      const fallbackText =
        'Unable to reach FreshMart store data right now. Please try again or contact our staff.';
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: fallbackText, time: nowTime },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleMic = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice speech recognition is supported in Chrome, Edge, and Safari.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';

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
        text: WELCOME_MESSAGE,
        time: 'Just now',
      },
    ]);
  };

  return (
    <>
      {/* Floating Chat Trigger */}
      <div
        style={{
          position: 'fixed',
          bottom: isMobile ? '16px' : '24px',
          right: isMobile ? '16px' : '24px',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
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
              cursor: 'pointer',
            }}
            onClick={() => setIsOpen(true)}
          >
            <Sparkles size={14} color="#f59e0b" />
            <span>FreshBot Assistant</span>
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
            position: 'relative',
          }}
          aria-label="Toggle FreshBot AI"
        >
          {isOpen ? (
            <X size={isMobile ? 22 : 26} color="#ffffff" />
          ) : (
            <Bot size={isMobile ? 24 : 28} color="#ffffff" />
          )}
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
                border: '2px solid #ffffff',
              }}
            />
          )}
        </button>
      </div>

      {/* Responsive Chat Panel */}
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
              width: isMobile ? 'auto' : isExpanded ? '680px' : '420px',
              maxWidth: isMobile ? 'calc(100vw - 16px)' : 'calc(100vw - 32px)',
              height: isMobile ? 'calc(100dvh - 16px)' : isExpanded ? '680px' : '590px',
              maxHeight: isMobile ? '96vh' : '88vh',
              backgroundColor: '#ffffff',
              borderRadius: isMobile ? '20px' : '24px',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              transition: 'width 0.25s ease, height 0.25s ease',
            }}
          >
            {/* Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #065f46 0%, #059669 50%, #10b981 100%)',
                color: '#ffffff',
                padding: isMobile ? '10px 14px' : '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <div
                  style={{
                    width: isMobile ? '34px' : '38px',
                    height: isMobile ? '34px' : '38px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                >
                  <Bot size={isMobile ? 19 : 22} color="#ffffff" />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: isMobile ? '13px' : '14px',
                        fontWeight: '800',
                        color: '#ffffff',
                      }}
                    >
                      FreshMart Assistant
                    </h3>
                    <span
                      style={{
                        fontSize: '8px',
                        textTransform: 'uppercase',
                        fontWeight: '800',
                        backgroundColor: 'rgba(255, 255, 255, 0.25)',
                        color: '#ffffff',
                        padding: '1px 5px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                      }}
                    >
                      LIVE STORE DATA
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '10.5px', color: 'rgba(255, 255, 255, 0.9)' }}>
                    English • हिंदी • ગુજરાતી • Verified Prices &amp; Stock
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
                      justifyContent: 'center',
                    }}
                    title={isExpanded ? 'Collapse' : 'Expand'}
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
                    justifyContent: 'center',
                  }}
                  title="Clear chat"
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
                    justifyContent: 'center',
                  }}
                  title={ttsEnabled ? 'Mute voice' : 'Enable voice'}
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
                    justifyContent: 'center',
                  }}
                  title="Close chat"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Quick Suggestion Chips */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                padding: '6px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                WebkitOverflowScrolling: 'touch',
                flexShrink: 0,
              }}
            >
              {QUICK_CHIPS.map((chip, idx) => (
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
                    flexShrink: 0,
                  }}
                >
                  <span>{chip.icon}</span>
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>

            {/* Messages */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: isMobile ? '10px' : '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                backgroundColor: '#f8fafc',
              }}
            >
              {messages.map((m) => {
                const isUser = m.sender === 'user';
                return (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isUser ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div
                      style={{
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
                        boxShadow: isUser
                          ? '0 4px 12px rgba(16, 185, 129, 0.2)'
                          : '0 2px 6px rgba(0, 0, 0, 0.04)',
                      }}
                    >
                      <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>

                      {/* Verified Products / In-Stock Alternatives */}
                      {Array.isArray(m.products) && m.products.length > 0 && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {m.products.map((p) => {
                            const itemId = p.id || p.name;
                            const currentQty = quantities[itemId] || 1;
                            const inCartQty = getItemCartQty(p);
                            const available = Boolean(p.inStock) && Number(p.stock) > 0;

                            return (
                              <div
                                key={itemId}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px',
                                  padding: '9px',
                                  backgroundColor: '#f8fafc',
                                  borderRadius: '12px',
                                  border: inCartQty > 0 ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                                }}
                              >
                                <div
                                  style={{
                                    width: '46px',
                                    height: '46px',
                                    borderRadius: '8px',
                                    backgroundColor: '#ffffff',
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                    border: '1px solid #e2e8f0',
                                  }}
                                >
                                  <img
                                    src={assetUrl(p.image || '/image/freshmart-logo.svg')}
                                    alt={p.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = assetUrl('/image/freshmart-logo.svg');
                                    }}
                                  />
                                </div>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                                    <h4
                                      style={{
                                        margin: 0,
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        color: '#0f172a',
                                      }}
                                    >
                                      {p.name}
                                    </h4>
                                    {p.offer && (
                                      <span
                                        style={{
                                          fontSize: '9px',
                                          fontWeight: '700',
                                          backgroundColor: '#ecfdf5',
                                          color: '#047857',
                                          padding: '1px 5px',
                                          borderRadius: '4px',
                                        }}
                                      >
                                        {p.offer}
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      marginTop: '3px',
                                      fontSize: '11px',
                                      color: '#64748b',
                                      flexWrap: 'wrap',
                                    }}
                                  >
                                    <span style={{ fontWeight: '800', color: '#10b981', fontSize: '12.5px' }}>
                                      ₹{p.price}
                                    </span>
                                    {p.oldPrice && p.oldPrice > p.price && (
                                      <del style={{ color: '#94a3b8' }}>₹{p.oldPrice}</del>
                                    )}
                                    <span>{p.unit}</span>
                                    <span style={{ color: available ? '#059669' : '#dc2626', fontWeight: '700' }}>
                                      {available ? `• ${p.stock} left` : '• Out of stock'}
                                    </span>
                                  </div>
                                </div>

                                {available && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: '8px',
                                        padding: '2px',
                                      }}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => handleQtyChange(itemId, -1, p.stock)}
                                        style={{
                                          width: '18px',
                                          height: '18px',
                                          border: 'none',
                                          background: 'transparent',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          color: '#475569',
                                        }}
                                      >
                                        <Minus size={11} />
                                      </button>
                                      <span
                                        style={{
                                          width: '16px',
                                          textAlign: 'center',
                                          fontSize: '11px',
                                          fontWeight: '800',
                                          color: '#0f172a',
                                        }}
                                      >
                                        {currentQty}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => handleQtyChange(itemId, 1, p.stock)}
                                        style={{
                                          width: '18px',
                                          height: '18px',
                                          border: 'none',
                                          background: 'transparent',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          color: '#475569',
                                        }}
                                      >
                                        <Plus size={11} />
                                      </button>
                                    </div>

                                    <button
                                      type="button"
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
                                        gap: '3px',
                                      }}
                                    >
                                      <Plus size={12} />
                                      <span>Add</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Verified Coupon Offers */}
                      {Array.isArray(m.offers) && m.offers.length > 0 && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {m.offers.map((o) => (
                            <div
                              key={o.code}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '7px 10px',
                                backgroundColor: '#f0fdf4',
                                border: '1px solid #bbf7d0',
                                borderRadius: '8px',
                                fontSize: '11.5px',
                              }}
                            >
                              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800', color: '#065f46' }}>
                                <Tag size={12} color="#059669" />
                                {o.code}
                              </span>
                              <span style={{ color: '#334155', fontWeight: '600' }}>
                                {o.label}{o.minOrder > 0 ? ` • Min ₹${o.minOrder}` : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Verified Orders */}
                      {Array.isArray(m.orders) && m.orders.length > 0 && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {m.orders.map((o) => (
                            <div
                              key={o.orderId}
                              style={{
                                padding: '8px 10px',
                                backgroundColor: '#f8fafc',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '11.5px',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#0f172a' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                  <Package size={12} color="#059669" />
                                  {o.orderId}
                                </span>
                                <span style={{ color: '#059669' }}>{o.status}</span>
                              </div>
                              <div style={{ color: '#64748b', marginTop: '2px' }}>
                                ₹{o.totalAmount} • Est. {o.estimatedDeliveryMinutes} mins
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {m.action && (
                        <button
                          type="button"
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
                            cursor: 'pointer',
                          }}
                        >
                          <Sparkles size={12} color="#059669" />
                          <span>{m.action.label}</span>
                        </button>
                      )}
                    </div>
                    <span style={{ fontSize: '10px', color: '#94a3b8', marginTop: '3px', padding: '0 4px' }}>
                      {m.time}
                    </span>
                  </div>
                );
              })}

              {isTyping && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    width: '54px',
                    padding: '8px 12px',
                    borderRadius: '16px',
                    borderTopLeftRadius: '4px',
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Cart Summary Ribbon */}
            {cart.length > 0 && (
              <div
                style={{
                  backgroundColor: '#ecfdf5',
                  borderTop: '1px solid #a7f3d0',
                  padding: '6px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#065f46', fontWeight: '700' }}>
                  <ShoppingBag size={14} color="#059669" />
                  <span>Cart: {totalItems} item(s) • ₹{grandTotal}</span>
                </div>
                <button
                  type="button"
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
                    gap: '4px',
                  }}
                >
                  <span>Checkout</span>
                  <ArrowRight size={10} />
                </button>
              </div>
            )}

            {/* Input Form */}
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
                flexShrink: 0,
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
                  flexShrink: 0,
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
                  placeholder={isMobile ? 'Ask price, stock, offers...' : 'Ask about items, offers, Hindi/ગુજરાતી...'}
                  style={{
                    width: '100%',
                    backgroundColor: '#f8fafc',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '9999px',
                    padding: '8px 30px 8px 32px',
                    fontSize: '13px',
                    color: '#1e293b',
                    outline: 'none',
                  }}
                />
                {input && (
                  <button
                    type="button"
                    onClick={() => {
                      setInput('');
                      inputRef.current?.focus();
                    }}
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
                      padding: 0,
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9999px',
                  backgroundColor: input.trim() && !isTyping ? '#10b981' : '#e2e8f0',
                  color: input.trim() && !isTyping ? '#ffffff' : '#94a3b8',
                  border: 'none',
                  cursor: input.trim() && !isTyping ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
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
