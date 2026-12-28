import React, { useState } from 'react';
import { ShoppingBag, Search, MapPin, Zap, User, Clock, Heart, Sparkles, X, ChevronRight, Shield } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/runtime';

export default function Navbar({ onSearch, activeCategory, setActiveCategory, onOpenTracking, onOpenRecipes, onOpenAuth, onOpenAdmin, onOpenChat }) {
  const { totalItems, setIsCartOpen } = useCart();
  const { user, token, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [userLocation, setUserLocation] = useState('Powai, Mumbai (400076)');

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      const res = await fetch(apiUrl('/api/me'), {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        setShowDeleteConfirm(false);
        logout();
      }
    } finally {
      setDeletingAccount(false);
    }
  };

  const isAdmin = user && user.role === 'admin';

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (onSearch) onSearch(val);
  };

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'vegetable', label: '🥦 Veggies' },
    { id: 'fruit', label: '🍎 Fruits' },
    { id: 'dairy', label: '🥛 A2 Dairy' },
    { id: 'drinks', label: '🧃 Drinks' },
    { id: 'snack', label: '🥨 Snacks' },
    { id: 'dessert', label: '🧁 Bakery' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 glass-nav" style={{ position: 'sticky', top: 0, zIndex: 50 }}>
        {/* Top Notice Bar */}
        <div style={{ background: 'linear-gradient(90deg, #059669, #10b981)', color: 'white', padding: '0.28rem 1rem', fontSize: '0.78rem', textAlign: 'center', fontWeight: '600' }}>
          ⚡ Lightning Delivery in <strong>10 Minutes</strong> • Code <span style={{ background: '#f59e0b', padding: '0.1rem 0.4rem', borderRadius: '4px', color: '#111827', fontWeight: '800' }}>FRESH50</span> for 50% OFF!
        </div>

        {/* Main Header (Wraps cleanly on small phones) */}
        <div className="container nav-main-row">
          
          {/* Logo & Delivery Tag */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => setActiveCategory('all')}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #10b981, #047857)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 3px 10px rgba(16, 185, 129, 0.35)' }}>
                <Zap size={19} fill="white" />
              </div>
              <div>
                <span style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.03em', color: '#0f172a', lineHeight: 1 }}>
                  Fresh<span style={{ color: '#10b981' }}>Mart</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.68rem', color: '#10b981', fontWeight: '700', textTransform: 'uppercase', lineHeight: 1 }}>
                  <Clock size={11} /> 10-Min
                </div>
              </div>
            </div>

            {/* Delivery Location Selector */}
            <div 
              onClick={() => setShowLocationModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#f1f5f9', padding: '0.3rem 0.65rem', borderRadius: '9999px', cursor: 'pointer', transition: 'all 0.2s ease', border: '1px solid #e2e8f0' }}
              title="Change Delivery Location"
            >
              <MapPin size={14} color="#10b981" />
              <div style={{ fontSize: '0.75rem', maxWidth: '140px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                <span style={{ fontWeight: '700', color: '#1e293b' }}>To: </span>
                <span style={{ color: '#64748b' }}>{userLocation}</span>
              </div>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div style={{ flex: '1', maxWidth: '420px', position: 'relative', minWidth: '180px' }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search vegetables, fruits, dairy..."
              value={searchTerm}
              onChange={handleSearchChange}
              style={{
                width: '100%',
                padding: '0.45rem 0.85rem 0.45rem 2.35rem',
                borderRadius: '9999px',
                border: '1.5px solid #e2e8f0',
                background: '#f8fafc',
                fontSize: '0.85rem',
                outline: 'none',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#10b981';
                e.target.style.background = '#ffffff';
                e.target.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.background = '#f8fafc';
                e.target.style.boxShadow = 'none';
              }}
            />
            {searchTerm && (
              <button
                onClick={() => { setSearchTerm(''); onSearch(''); }}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Right Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            
            {/* AI Chatbot Header Button */}
            <button
              onClick={onOpenChat}
              style={{
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '0.42rem 0.85rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.8rem',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 3px 10px rgba(16, 185, 129, 0.3)'
              }}
              title="Open AI Chef & Grocery Assistant"
            >
              <Sparkles size={14} color="#fef08a" />
              <span>AI ChatBot</span>
            </button>

            {/* Admin ERP Button */}
            {isAdmin && (
              <button
                onClick={onOpenAdmin}
                style={{
                  background: '#0f172a',
                  color: '#34d399',
                  border: '1px solid #059669',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                <Shield size={14} />
                <span>Admin ERP</span>
              </button>
            )}

            {/* Recipes Modal Button */}
            <button
              onClick={onOpenRecipes}
              className="btn btn-outline"
              style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem', borderRadius: '8px' }}
            >
              <Sparkles size={14} color="#f59e0b" />
              <span>Recipes</span>
            </button>

            {/* Live GPS Order Tracking Button */}
            <button
              onClick={onOpenTracking}
              className="btn btn-outline"
              style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem', borderRadius: '8px' }}
            >
              <Clock size={14} color="#0284c7" />
              <span>Track Orders</span>
            </button>

            {/* User Profile / Login */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1e293b' }}>
                  Hi, {user.name?.split(' ')[0] || 'User'}
                </span>
                <button
                  onClick={logout}
                  style={{ background: '#fee2e2', border: 'none', padding: '0.35rem 0.6rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', color: '#ef4444', fontWeight: '700' }}
                >
                  Logout
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '0.35rem 0.55rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.72rem', color: '#475569', fontWeight: '700' }}
                  title="Delete my account"
                >
                  Delete my account
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="btn btn-outline"
                style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem', borderRadius: '8px' }}
              >
                <User size={14} />
                <span>Sign In</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="btn btn-primary"
              style={{ padding: '0.45rem 0.95rem', borderRadius: '8px', fontSize: '0.85rem' }}
            >
              <ShoppingBag size={16} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: '#f59e0b',
                    color: '#111827',
                    fontWeight: '800',
                    fontSize: '0.72rem',
                    borderRadius: '9999px',
                    padding: '0.1rem 0.4rem',
                    marginLeft: '0.25rem',
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Compact Category Filter Bar */}
        <div style={{ background: '#ffffff', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '0.35rem 0' }}>
          <div className="container" style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: '9999px',
                    border: active ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                    background: active ? '#ecfdf5' : '#ffffff',
                    color: active ? '#059669' : '#475569',
                    fontWeight: active ? '700' : '500',
                    fontSize: '0.8rem',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Delete Account Confirmation Modal (DPDP Act 2023) */}
      {showDeleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.65)', padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '16px', maxWidth: '400px', width: '100%', padding: '1.5rem', boxShadow: '0 20px 40px rgba(0,0,0,0.25)' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>Delete my account?</h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
              This permanently removes your profile, saved phone, and delivery address. Past order amounts are anonymised for accounting.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" onClick={() => setShowDeleteConfirm(false)} className="btn btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={handleDeleteAccount}
                style={{ background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', padding: '0.45rem 0.9rem', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
              >
                {deletingAccount ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Location Modal */}
      {showLocationModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.75rem', width: '90%', maxWidth: '420px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Select Delivery Location</h3>
              <button onClick={() => setShowLocationModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>Groceries will be dispatched from your nearest local FreshMart dark store hub.</p>
            {['Powai, Mumbai (400076)', 'Bandra West, Mumbai (400050)', 'Indiranagar, Bengaluru (560038)', 'Connaught Place, New Delhi (110001)'].map((loc) => (
              <div
                key={loc}
                onClick={() => { setUserLocation(loc); setShowLocationModal(false); }}
                style={{
                  padding: '0.8rem 1rem',
                  borderRadius: '10px',
                  marginBottom: '0.6rem',
                  border: userLocation === loc ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                  background: userLocation === loc ? '#ecfdf5' : '#f8fafc',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontWeight: userLocation === loc ? '700' : '500',
                }}
              >
                <span>{loc}</span>
                <ChevronRight size={16} color="#94a3b8" />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
