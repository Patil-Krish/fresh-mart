import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiUrl } from '../config/runtime';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const legacyUser = localStorage.getItem('freshmartUser');
      if (!localStorage.getItem('freshmart_user') && legacyUser) {
        localStorage.setItem('freshmart_user', legacyUser);
        localStorage.removeItem('freshmartUser');
      }
      const saved = localStorage.getItem('freshmart_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    const legacyToken = localStorage.getItem('freshmartToken');
    if (!localStorage.getItem('freshmart_token') && legacyToken) {
      localStorage.setItem('freshmart_token', legacyToken);
      localStorage.removeItem('freshmartToken');
    }
    return localStorage.getItem('freshmart_token') || '';
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('freshmart_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('freshmart_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('freshmart_token', token);
    } else {
      localStorage.removeItem('freshmart_token');
    }
  }, [token]);

  const login = (userData, authToken = 'session-token') => {
    setUser(userData);
    setToken(authToken);
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('freshmart_user');
    localStorage.removeItem('freshmart_token');
  };

  // Validate stored session token against live /api/me so stale/invalid tokens reset cleanly
  useEffect(() => {
    if (!user || !token || token === 'session-token' || token === 'auth-token') {
      if (user && (!token || token === 'session-token' || token === 'auth-token')) {
        logout();
      }
      return;
    }
    if (typeof fetch !== 'function') return;
    let cancelled = false;
    fetch(apiUrl('/api/me'), { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!cancelled && res.status === 401) {
          logout();
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
