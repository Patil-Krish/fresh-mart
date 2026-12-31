import React, { useState, useEffect } from 'react';
import { X, Lock, Mail, User, ArrowRight, Sparkles, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { apiUrl } from '../config/runtime';

export default function AuthModal({ isOpen, onClose, initialSignUp = true }) {
  const { login } = useAuth();
  const [isSignUp, setIsSignUp] = useState(initialSignUp);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lockSeconds, setLockSeconds] = useState(0);
  const [regionInfo, setRegionInfo] = useState({ allowed: true, country: '' });

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const t = setInterval(() => setLockSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [lockSeconds]);

  useEffect(() => {
    if (!isOpen || !isSignUp) return;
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
  }, [isOpen, isSignUp]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSignUp && lockSeconds > 0) return;
    if (isSignUp && !regionInfo.allowed) {
      setErrorMsg('FreshMart registration is only available in India and nearby South Asian countries.');
      return;
    }
    setErrorMsg('');

    if (isSignUp && (password.trim().length < 8 || password.length < 8 || password.length > 128)) {
      setErrorMsg('Password must be 8 to 128 non-blank characters long');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isSignUp ? '/signup' : '/login';
      const cleanId = email.trim();
      const bodyPayload = isSignUp ? { name: name.trim(), email: cleanId, password } : { email: cleanId, password };

      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      const data = await res.json();

      if (res.ok && (data.success || data.user)) {
        setLockSeconds(0);
        login(data.user || { name: name || cleanId.split('@')[0], email: cleanId, role: data.user?.role || 'user' }, data.token || 'auth-token');
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        onClose();
      } else {
        if (data.locked && Number(data.retryAfterSeconds) > 0) {
          setLockSeconds(Number(data.retryAfterSeconds));
        }
        setErrorMsg(data.message || 'Invalid email or password');
      }
    } catch {
      setErrorMsg('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)', padding: '1rem' }}>
      <div style={{ background: '#ffffff', borderRadius: '24px', width: '100%', maxWidth: '440px', padding: '2.25rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)', position: 'relative' }}>
        
        {/* Close Button */}
        <button onClick={onClose} style={{ position: 'absolute', right: '1.25rem', top: '1.25rem', background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <X size={18} color="#64748b" />
        </button>

        {/* Modal Branding Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.85rem auto', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)' }}>
            <Sparkles size={24} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em' }}>
            {isSignUp ? 'Create your Account' : 'Sign in to FreshMart'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
            {isSignUp ? 'Instant access to 10-minute grocery delivery & 50% discount' : 'Access your saved basket, order tracking & member perks'}
          </p>
        </div>

        {errorMsg && (
          <div style={{ background: lockSeconds > 0 ? '#fef2f2' : '#fee2e2', color: '#dc2626', padding: '0.65rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', marginBottom: '1rem', fontWeight: '600', display: 'flex', alignItems: 'flex-start', gap: '0.45rem', border: lockSeconds > 0 ? '1px solid #f87171' : 'none' }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div>{errorMsg}</div>
              {lockSeconds > 0 && !isSignUp && (
                <div style={{ fontSize: '0.72rem', marginTop: '0.2rem', color: '#991b1b' }}>
                  Retry available in {Math.floor(lockSeconds / 60)}m {String(lockSeconds % 60).padStart(2, '0')}s
                </div>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {isSignUp && (
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.35rem' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  required
                  placeholder="e.g. Krish Patil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.75rem 0.65rem 2.4rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.35rem' }}>
              {isSignUp ? 'Email Address' : 'Email or User ID'}
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type={isSignUp ? 'email' : 'text'}
                required
                placeholder={isSignUp ? 'name@example.com' : 'name@example.com or 24-char User ID'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.75rem 0.65rem 2.4rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '0.35rem' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                required
                minLength={isSignUp ? 8 : undefined}
                maxLength={128}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.75rem 0.65rem 2.4rem', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>
          </div>

          {isSignUp && (
            <div
              style={{
                padding: '0.55rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: '600',
                background: regionInfo.allowed ? '#ecfdf5' : '#fef2f2',
                color: regionInfo.allowed ? '#065f46' : '#b91c1c',
                border: `1px solid ${regionInfo.allowed ? '#a7f3d0' : '#fecaca'}`,
              }}
            >
              {regionInfo.allowed
                ? 'Region: Available for India (+91) & nearby South Asian countries only.'
                : `Registration unavailable in your detected region (${regionInfo.country || 'outside South Asia'}). India & nearby countries only.`}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (!isSignUp && lockSeconds > 0) || (isSignUp && !regionInfo.allowed)}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', marginTop: '0.5rem', fontSize: '1rem', opacity: loading || (!isSignUp && lockSeconds > 0) || (isSignUp && !regionInfo.allowed) ? 0.65 : 1 }}
          >
            {loading ? 'Authenticating...' : !isSignUp && lockSeconds > 0 ? `Locked (${lockSeconds}s)` : isSignUp ? 'Create My Account' : 'Sign In'}
            <ArrowRight size={17} />
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: '#64748b' }}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account yet? "}
          <span
            onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(''); setLockSeconds(0); }}
            style={{ color: '#10b981', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
          >
            {isSignUp ? 'Sign In here' : 'Sign Up free'}
          </span>
        </div>

        <div style={{ marginTop: '1.25rem', padding: '0.65rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.72rem', color: '#64748b', textAlign: 'center', border: '1px solid #f1f5f9' }}>
          🔐 Passwords protected by PBKDF2-SHA512 + AES-256-GCM • 5-try brute-force lock
        </div>

      </div>
    </div>
  );
}
