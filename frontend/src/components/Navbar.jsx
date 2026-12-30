import React, { useState } from 'react';
import { ShoppingBag, Search, MapPin, Zap, User, Clock, Sparkles, X, ChevronRight, Shield, Menu, LogOut, Trash2, ChevronDown, Bell, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/runtime';

export default function Navbar({
  onSearch,
  activeCategory,
  setActiveCategory,
  onOpenTracking,
  onOpenRecipes,
  onOpenAuth,
  onOpenAdmin,
  onOpenChat,
  notifications = [],
  unreadCount = 0,
  onMarkAllRead,
  onSelectNotification,
  browserAlertsEnabled = false,
  onToggleBrowserAlerts,
}) {
  const { totalItems, setIsCartOpen } = useCart();
  const { user, token, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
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
        <div className="fm-notice-bar">
          ⚡ 10-Min Delivery • Code <span style={{ background: '#f59e0b', padding: '0.08rem 0.35rem', borderRadius: '4px', color: '#111827', fontWeight: '800' }}>FRESH50</span> for 50% OFF!
        </div>

        {/* Main Header (Responsive across phones, tablets & desktop) */}
        <div className="container nav-main-row">
          
          {/* Left: Logo & Location */}
          <div className="fm-nav-brand-group">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', flexShrink: 0 }} onClick={() => setActiveCategory('all')}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #10b981, #047857)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 3px 10px rgba(16, 185, 129, 0.35)' }}>
                <Zap size={18} fill="white" />
              </div>
              <div>
                <span style={{ fontSize: '1.15rem', fontWeight: '800', letterSpacing: '-0.03em', color: '#0f172a', lineHeight: 1 }}>
                  Fresh<span style={{ color: '#10b981' }}>Mart</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.64rem', color: '#10b981', fontWeight: '700', textTransform: 'uppercase', lineHeight: 1 }}>
                  <Clock size={10} /> 10-Min
                </div>
              </div>
            </div>

            {/* Delivery Location Selector */}
            <div
              onClick={() => setShowLocationModal(true)}
              className="fm-nav-location"
              title="Change Delivery Location"
            >
              <MapPin size={13} color="#10b981" style={{ flexShrink: 0 }} />
              <div className="fm-nav-location-text">
                <span style={{ fontWeight: '700', color: '#1e293b' }}>To: </span>
                <span style={{ color: '#64748b' }}>{userLocation}</span>
              </div>
            </div>
          </div>

          {/* Search Bar (Full row on phones/tablets, inline on desktop) */}
          <div className="fm-nav-search">
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search vegetables, fruits, dairy..."
              value={searchTerm}
              onChange={handleSearchChange}
              style={{
                width: '100%',
                padding: '0.48rem 2rem 0.48rem 2.3rem',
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
                type="button"
                aria-label="Clear search"
                onClick={() => { setSearchTerm(''); onSearch(''); }}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Right Actions */}
          <div className="fm-nav-actions">
            
            {/* Desktop Action Controls */}
            <button
              type="button"
              onClick={onOpenChat}
              className="fm-desktop-only"
              style={{
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '0.42rem 0.8rem',
                borderRadius: '8px',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.78rem',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 3px 10px rgba(16, 185, 129, 0.3)',
                whiteSpace: 'nowrap',
              }}
              title="Open AI Chef & Grocery Assistant"
            >
              <Sparkles size={14} color="#fef08a" />
              <span>AI ChatBot</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="fm-desktop-only"
                style={{
                  background: '#0f172a',
                  color: '#34d399',
                  border: '1px solid #059669',
                  padding: '0.4rem 0.7rem',
                  borderRadius: '8px',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Shield size={14} />
                <span>Admin ERP</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenRecipes}
              className="btn btn-outline fm-desktop-only"
              style={{ padding: '0.42rem 0.7rem', fontSize: '0.78rem', borderRadius: '8px', whiteSpace: 'nowrap' }}
            >
              <Sparkles size={14} color="#f59e0b" />
              <span>Recipes</span>
            </button>

            <button
              type="button"
              onClick={onOpenTracking}
              className="btn btn-outline fm-desktop-only"
              style={{ padding: '0.42rem 0.7rem', fontSize: '0.78rem', borderRadius: '8px', whiteSpace: 'nowrap' }}
            >
              <Clock size={14} color="#0284c7" />
              <span>Track Orders</span>
            </button>

            {user ? (
              <div className="fm-desktop-only" style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.65rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#0f172a',
                    fontSize: '0.78rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <User size={14} color="#059669" />
                  <span>{user.name?.split(' ')[0] || 'Account'}</span>
                  <ChevronDown size={13} color="#64748b" />
                </button>
                {accountMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      right: 0,
                      width: '210px',
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 14px 30px -6px rgba(15, 23, 42, 0.2)',
                      padding: '0.45rem',
                      zIndex: 80,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ padding: '0.4rem 0.55rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.75rem', color: '#475569' }}>
                      <strong style={{ color: '#0f172a', display: 'block' }}>{user.name || 'Member'}</strong>
                      <span style={{ textTransform: 'uppercase', fontSize: '0.66rem', color: '#059669', fontWeight: '700' }}>{user.role || 'user'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setAccountMenuOpen(false); logout(); }}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.55rem', borderRadius: '8px', border: 'none', background: 'transparent', color: '#dc2626', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer', textAlign: 'left' }}
                    >
                      <LogOut size={14} />
                      <span>Logout</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAccountMenuOpen(false); setShowDeleteConfirm(true); }}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.55rem', borderRadius: '8px', border: 'none', background: 'transparent', color: '#64748b', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', textAlign: 'left' }}
                    >
                      <Trash2 size={14} />
                      <span>Delete my account</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="btn btn-outline fm-desktop-only"
                style={{ padding: '0.42rem 0.75rem', fontSize: '0.78rem', borderRadius: '8px' }}
              >
                <User size={14} />
                <span>Sign In</span>
              </button>
            )}

            {/* Order Status Alerts Bell (All Devices) */}
            {user && (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-label="Order status alerts"
                  onClick={() => {
                    setAlertsOpen((prev) => !prev);
                    setAccountMenuOpen(false);
                  }}
                  style={{
                    position: 'relative',
                    padding: '0.42rem 0.55rem',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: alertsOpen ? '#ecfdf5' : '#f8fafc',
                    color: alertsOpen ? '#059669' : '#334155',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Order status notifications"
                >
                  <Bell size={16} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-5px',
                        right: '-5px',
                        background: '#ef4444',
                        color: '#ffffff',
                        fontSize: '0.64rem',
                        fontWeight: '800',
                        borderRadius: '9999px',
                        minWidth: '16px',
                        height: '16px',
                        padding: '0 4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #ffffff',
                      }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: 'min(340px, calc(100vw - 24px))',
                      background: '#ffffff',
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.25)',
                      zIndex: 95,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ padding: '0.7rem 0.85rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
                      <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>Order Status Alerts</strong>
                      {unreadCount > 0 && onMarkAllRead && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          style={{ background: 'none', border: 'none', color: '#059669', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                        >
                          <Check size={12} /> Mark read
                        </button>
                      )}
                    </div>

                    {onToggleBrowserAlerts && (
                      <div style={{ padding: '0.5rem 0.85rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.73rem', color: '#475569' }}>
                        <span>Browser push alerts</span>
                        <button
                          type="button"
                          onClick={onToggleBrowserAlerts}
                          style={{
                            padding: '0.2rem 0.55rem',
                            borderRadius: '9999px',
                            border: 'none',
                            background: browserAlertsEnabled ? '#ecfdf5' : '#e2e8f0',
                            color: browserAlertsEnabled ? '#047857' : '#334155',
                            fontWeight: '700',
                            fontSize: '0.7rem',
                            cursor: 'pointer',
                          }}
                        >
                          {browserAlertsEnabled ? 'Enabled' : 'Enable'}
                        </button>
                      </div>
                    )}

                    <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '1.1rem 0.85rem', textAlign: 'center', fontSize: '0.76rem', color: '#64748b' }}>
                          Verified status alerts will appear here when your orders are confirmed or updated.
                        </div>
                      ) : (
                        notifications.slice(0, 8).map((alert) => (
                          <div
                            key={alert.id}
                            onClick={() => {
                              setAlertsOpen(false);
                              if (onSelectNotification) onSelectNotification(alert);
                            }}
                            style={{
                              padding: '0.68rem 0.85rem',
                              borderBottom: '1px solid #f1f5f9',
                              background: alert.unread ? '#f0fdf4' : '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.2rem',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
                              <strong style={{ color: '#0f172a' }}>Order #{alert.orderId}</strong>
                              <span style={{ color: '#059669', fontWeight: '800', fontSize: '0.72rem' }}>{alert.status}</span>
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#475569' }}>
                              {alert.message}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#94a3b8' }}>
                              <span>{alert.estimatedDeliveryMinutes && alert.status !== 'Delivered' && alert.status !== 'Cancelled' ? `Est. ~${alert.estimatedDeliveryMinutes} mins` : 'Tap to track'}</span>
                              <span>{alert.timeLabel || ''}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cart Button (Always visible across all devices) */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="btn btn-primary"
              style={{ padding: '0.42rem 0.75rem', borderRadius: '10px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
            >
              <ShoppingBag size={15} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: '#f59e0b',
                    color: '#111827',
                    fontWeight: '800',
                    fontSize: '0.7rem',
                    borderRadius: '9999px',
                    padding: '0.08rem 0.38rem',
                    marginLeft: '0.15rem',
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>

            {/* Mobile & Tablet Menu Toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="btn btn-outline fm-mobile-only"
              style={{ padding: '0.42rem 0.55rem', borderRadius: '10px', minWidth: '38px' }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Menu Drawer */}
        {mobileMenuOpen && (
          <div className="fm-mobile-drawer fm-mobile-only">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0f172a' }}>
                  {user ? `Hi, ${user.name || 'Member'}` : 'Welcome to FreshMart'}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  Delivering to {userLocation}
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); setShowLocationModal(true); }}
                style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', borderRadius: '8px', padding: '0.32rem 0.6rem', fontSize: '0.74rem', fontWeight: '700', cursor: 'pointer' }}
              >
                Change Area
              </button>
            </div>

            <div className="fm-mobile-drawer-grid">
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenChat(); }}
                className="btn btn-primary"
                style={{ padding: '0.55rem 0.65rem', fontSize: '0.8rem', borderRadius: '10px' }}
              >
                <Sparkles size={14} color="#fef08a" />
                <span>AI ChatBot</span>
              </button>

              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenTracking(); }}
                className="btn btn-outline"
                style={{ padding: '0.55rem 0.65rem', fontSize: '0.8rem', borderRadius: '10px' }}
              >
                <Clock size={14} color="#0284c7" />
                <span>Track Orders</span>
              </button>

              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenRecipes(); }}
                className="btn btn-outline"
                style={{ padding: '0.55rem 0.65rem', fontSize: '0.8rem', borderRadius: '10px' }}
              >
                <Sparkles size={14} color="#f59e0b" />
                <span>90+ Recipes</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onOpenAdmin(); }}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.55rem 0.65rem', borderRadius: '10px', border: '1px solid #059669', background: '#0f172a', color: '#34d399', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                >
                  <Shield size={14} />
                  <span>Admin ERP</span>
                </button>
              )}
            </div>

            {user ? (
              <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.35rem', borderTop: '1px solid #f1f5f9' }}>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); logout(); }}
                  style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.5rem', borderRadius: '8px', border: 'none', background: '#fee2e2', color: '#dc2626', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer' }}
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setShowDeleteConfirm(true); }}
                  style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#475569', fontSize: '0.76rem', fontWeight: '700', cursor: 'pointer' }}
                >
                  <Trash2 size={14} />
                  <span>Delete Account</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenAuth(); }}
                className="btn btn-outline"
                style={{ width: '100%', padding: '0.55rem', fontSize: '0.84rem' }}
              >
                <User size={15} />
                <span>Sign In / Register</span>
              </button>
            )}
          </div>
        )}

        {/* Compact Category Filter Bar */}
        <div className="fm-category-strip">
          <div className="container fm-category-scroll">
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  style={{
                    padding: '0.32rem 0.78rem',
                    borderRadius: '9999px',
                    border: active ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                    background: active ? '#ecfdf5' : '#ffffff',
                    color: active ? '#059669' : '#475569',
                    fontWeight: active ? '700' : '500',
                    fontSize: '0.78rem',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    flexShrink: 0,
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
