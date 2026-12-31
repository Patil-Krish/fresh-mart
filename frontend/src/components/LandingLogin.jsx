import React, { useState, useEffect } from 'react';
import { ShoppingBag, ShieldCheck, Lock, Mail, User, Phone, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/runtime';

export default function LandingLogin({ onAdminSuccess }) {
  const { login } = useAuth();

  // Single-card portal view: 'customer' by default; 'admin' only when switched or via ?portal=admin / #admin
  const [portal, setPortal] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('portal') === 'admin' || window.location.hash === '#admin') {
        return 'admin';
      }
    }
    return 'customer';
  });

  // Customer (Normal User) state
  const [customerMode, setCustomerMode] = useState('login'); // 'login' | 'signup'
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPassword, setCustPassword] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custLoading, setCustLoading] = useState(false);
  const [custError, setCustError] = useState('');
  const [custLockSeconds, setCustLockSeconds] = useState(0);
  const [regionInfo, setRegionInfo] = useState({ allowed: true, country: '' });

  // Admin Use state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminLockSeconds, setAdminLockSeconds] = useState(0);

  useEffect(() => {
    if (custLockSeconds <= 0 && adminLockSeconds <= 0) return;
    const t = setInterval(() => {
      setCustLockSeconds((s) => Math.max(0, s - 1));
      setAdminLockSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [custLockSeconds, adminLockSeconds]);

  useEffect(() => {
    if (customerMode !== 'signup') return;
    let cancelled = false;
    fetch(apiUrl('/api/region'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.allowed === 'boolean') {
          setRegionInfo({ allowed: data.allowed, country: data.country || '' });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [customerMode]);

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    if (customerMode === 'login' && custLockSeconds > 0) return;
    if (customerMode === 'signup' && !regionInfo.allowed) {
      setCustError('FreshMart registration is only available in India and nearby South Asian countries.');
      return;
    }
    setCustError('');

    if (customerMode === 'signup' && (custPassword.trim().length < 8 || custPassword.length < 8 || custPassword.length > 128)) {
      setCustError('Password must be 8 to 128 non-blank characters long');
      return;
    }

    setCustLoading(true);
    try {
      const endpoint = customerMode === 'signup' ? '/signup' : '/login';
      const cleanId = custEmail.trim();
      const payload = customerMode === 'signup'
        ? { name: custName.trim(), email: cleanId, password: custPassword, phone: custPhone }
        : { email: cleanId, password: custPassword };

      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success && data.user) {
        setCustLockSeconds(0);
        login(data.user, data.token);
        if (data.user.role === 'admin' && onAdminSuccess) {
          onAdminSuccess();
        }
      } else {
        if (data.locked && Number(data.retryAfterSeconds) > 0) {
          setCustLockSeconds(Number(data.retryAfterSeconds));
        }
        setCustError(data.message || 'Invalid email or password');
      }
    } catch {
      setCustError('Could not reach the server. Please try again.');
    } finally {
      setCustLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    if (adminLockSeconds > 0) return;
    setAdminError('');
    setAdminLoading(true);

    try {
      const res = await fetch(apiUrl('/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail.trim(), password: adminPassword }),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.user) {
        if (data.locked && Number(data.retryAfterSeconds) > 0) {
          setAdminLockSeconds(Number(data.retryAfterSeconds));
        }
        setAdminError(data.message || 'Invalid administrator credentials');
        return;
      }

      if (data.user.role !== 'admin') {
        setAdminError('Access Denied: This account does not have Administrator privileges.');
        return;
      }

      setAdminLockSeconds(0);
      login(data.user, data.token);
      if (onAdminSuccess) onAdminSuccess();
    } catch {
      setAdminError('Could not reach the server. Please try again.');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #064e3b 50%, #0f172a 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem 1rem',
    }}>
      {/* Brand Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem', color: 'white' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(16, 185, 129, 0.18)',
          border: '1px solid rgba(52, 211, 153, 0.4)',
          padding: '0.35rem 0.9rem',
          borderRadius: '9999px',
          fontSize: '0.78rem',
          fontWeight: '700',
          color: '#a7f3d0',
          marginBottom: '0.75rem',
        }}>
          <Zap size={14} fill="#34d399" color="#34d399" /> FreshMart Express • 10-Minute Delivery
        </div>
        <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: '800', margin: 0, letterSpacing: '-0.02em' }}>
          Welcome to Fresh<span style={{ color: '#34d399' }}>Mart</span>
        </h1>
        <p style={{ color: '#cbd5e1', fontSize: '0.92rem', marginTop: '0.35rem' }}>
          {portal === 'admin' ? 'Administrator Portal • Role verified server-side' : 'Sign in or create an account to start shopping'}
        </p>
      </div>

      {/* Single Unified Login Card (Normal User by default; Admin shown on demand) */}
      <div style={{
        width: '100%',
        maxWidth: '440px',
      }}>

        {portal === 'customer' ? (
        /* 1. NORMAL USER (CUSTOMER PORTAL) */
        <section style={{
          background: '#ffffff',
          borderRadius: '22px',
          padding: '2rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          borderTop: '5px solid #10b981',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>Normal User</h2>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>Shop groceries, track live orders &amp; manage basket</p>
            </div>
          </div>

          {/* Sign In / Sign Up Switch */}
          <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f5f9', padding: '4px', borderRadius: '10px', marginBottom: '1.1rem' }}>
            <button
              type="button"
              onClick={() => { setCustomerMode('login'); setCustError(''); }}
              style={{
                flex: 1,
                padding: '0.45rem',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.82rem',
                cursor: 'pointer',
                background: customerMode === 'login' ? '#10b981' : 'transparent',
                color: customerMode === 'login' ? '#ffffff' : '#475569',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setCustomerMode('signup'); setCustError(''); }}
              style={{
                flex: 1,
                padding: '0.45rem',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.82rem',
                cursor: 'pointer',
                background: customerMode === 'signup' ? '#10b981' : 'transparent',
                color: customerMode === 'signup' ? '#ffffff' : '#475569',
              }}
            >
              Create Account
            </button>
          </div>

          {custError && (
            <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.55rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.9rem' }}>
              {custError}
            </div>
          )}

          <form onSubmit={handleCustomerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1 }}>
            {customerMode === 'signup' && (
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.3rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.88rem' }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.3rem' }}>
                {customerMode === 'signup' ? 'Customer Email' : 'Customer Email or User ID'}
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={customerMode === 'signup' ? 'email' : 'text'}
                  required
                  placeholder={customerMode === 'signup' ? 'you@example.com' : 'you@example.com or 24-char User ID'}
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.3rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="password"
                  required
                  minLength={customerMode === 'signup' ? 8 : undefined}
                  maxLength={128}
                  placeholder="••••••••"
                  value={custPassword}
                  onChange={(e) => setCustPassword(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.3rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            {customerMode === 'signup' && (
              <>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.3rem' }}>Phone Number (Optional — India / Nearby)</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.3rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.88rem' }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.5rem 0.7rem',
                    borderRadius: '8px',
                    fontSize: '0.74rem',
                    fontWeight: '600',
                    background: regionInfo.allowed ? '#ecfdf5' : '#fef2f2',
                    color: regionInfo.allowed ? '#065f46' : '#b91c1c',
                    border: `1px solid ${regionInfo.allowed ? '#a7f3d0' : '#fecaca'}`,
                  }}
                >
                  {regionInfo.allowed
                    ? 'Available for India (+91) and nearby South Asian countries only.'
                    : `Registration unavailable in ${regionInfo.country || 'your region'}. India & nearby countries only.`}
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={custLoading || (customerMode === 'login' && custLockSeconds > 0)}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.35rem', padding: '0.75rem', fontSize: '0.95rem', opacity: custLoading || (customerMode === 'login' && custLockSeconds > 0) ? 0.65 : 1 }}
            >
              <span>{custLoading ? 'Please wait...' : customerMode === 'login' && custLockSeconds > 0 ? `Locked (${Math.floor(custLockSeconds / 60)}m ${String(custLockSeconds % 60).padStart(2, '0')}s)` : customerMode === 'signup' ? 'Create Account & Shop' : 'Sign In to Store'}</span>
              <ArrowRight size={17} />
            </button>
          </form>

          <div style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'center',
          }}>
            <button
              type="button"
              onClick={() => { setPortal('admin'); setCustError(''); setAdminError(''); }}
              style={{
                background: 'none',
                border: 'none',
                color: '#64748b',
                fontSize: '0.78rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.25rem 0.5rem',
              }}
            >
              <ShieldCheck size={14} color="#64748b" />
              <span>Admin Portal</span>
            </button>
          </div>
        </section>
        ) : (
        /* 2. ADMIN USE (ADMINISTRATOR PORTAL - SHOWN ONLY FOR ADMIN) */
        <section style={{
          background: '#0f172a',
          color: '#f8fafc',
          borderRadius: '22px',
          padding: '2rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #334155',
          borderTop: '5px solid #3b82f6',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.18)', color: '#60a5fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff', margin: 0 }}>Admin Use</h2>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>Store Control, Orders, Inventory &amp; ERP Portal</p>
            </div>
          </div>

          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            borderRadius: '10px',
            padding: '0.65rem 0.85rem',
            fontSize: '0.78rem',
            color: '#93c5fd',
            marginBottom: '1.15rem',
          }}>
            Restricted to authorized FreshMart Administrators. Role is verified server-side.
          </div>

          {adminError && (
            <div style={{ background: 'rgba(220, 38, 38, 0.18)', border: '1px solid rgba(248, 113, 113, 0.4)', color: '#fca5a5', padding: '0.55rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.9rem' }}>
              {adminError}
            </div>
          )}

          <form onSubmit={handleAdminSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', flex: 1 }}>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '0.3rem' }}>Admin Email or User ID</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="#64748b" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  required
                  placeholder="admin@freshmart.com or User ID"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.3rem', borderRadius: '10px', border: '1.5px solid #334155', background: '#1e293b', color: '#ffffff', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '0.3rem' }}>Admin Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#64748b" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.3rem', borderRadius: '10px', border: '1.5px solid #334155', background: '#1e293b', color: '#ffffff', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={adminLoading || adminLockSeconds > 0}
              style={{
                width: '100%',
                marginTop: '0.35rem',
                padding: '0.75rem',
                fontSize: '0.95rem',
                fontWeight: '700',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: '#ffffff',
                cursor: adminLockSeconds > 0 ? 'not-allowed' : 'pointer',
                opacity: adminLoading || adminLockSeconds > 0 ? 0.65 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)',
              }}
            >
              <span>{adminLoading ? 'Verifying...' : adminLockSeconds > 0 ? `Locked (${Math.floor(adminLockSeconds / 60)}m ${String(adminLockSeconds % 60).padStart(2, '0')}s)` : 'Sign In as Admin'}</span>
              <ArrowRight size={17} />
            </button>
          </form>

          <div style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid #1e293b',
            display: 'flex',
            justifyContent: 'center',
          }}>
            <button
              type="button"
              onClick={() => { setPortal('customer'); setAdminError(''); setCustError(''); }}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                fontSize: '0.78rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.25rem 0.5rem',
              }}
            >
              <span>&larr; Back to Customer Sign In</span>
            </button>
          </div>
        </section>
        )}

      </div>
    </div>
  );
}
