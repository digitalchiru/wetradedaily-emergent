/**
 * Authentication Context with Google OAuth
 * Handles user authentication state and session management
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const API_BASE = import.meta.env.REACT_APP_BACKEND_URL || '';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  user_id: string;
  email: string;
  name: string;
  picture?: string;
  role: 'user' | 'pro' | 'admin';
  subscription_tier: string;
  two_factor_enabled: boolean;
  created_at: string;
  last_login?: string;
}

export interface Session {
  session_id: string;
  device_info: {
    device_type: string;
    device_name: string;
    browser: string;
    os: string;
    ip_address: string;
    location: string;
  };
  ip_address: string;
  created_at: string;
  is_current: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: () => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  verify2FA: (code: string, userId: string) => Promise<boolean>;
  setup2FA: () => Promise<{ secret: string; qr_code: string; backup_codes: string[] } | null>;
  verifySetup2FA: (code: string) => Promise<boolean>;
  disable2FA: (code: string) => Promise<boolean>;
  getSessions: () => Promise<Session[]>;
  revokeSession: (sessionId: string) => Promise<boolean>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = !!user;

  // Check authentication status
  const checkAuth = useCallback(async () => {
    // CRITICAL: Skip auth check if returning from OAuth callback
    // AuthCallback will handle session exchange
    if (window.location.hash?.includes('session_id=')) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/me`, {
        credentials: 'include',
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial auth check
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login via Google OAuth
  // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
  const login = useCallback(() => {
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      await fetch(`${API_BASE}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      navigate('/');
    }
  }, [navigate]);

  // 2FA verification during login
  const verify2FA = useCallback(async (code: string, userId: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/2fa/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code, user_id: userId }),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error('2FA verification failed:', err);
      return false;
    }
  }, []);

  // Setup 2FA
  const setup2FA = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/2fa/setup`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (err) {
      console.error('2FA setup failed:', err);
      return null;
    }
  }, []);

  // Verify 2FA setup
  const verifySetup2FA = useCallback(async (code: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/2fa/verify-setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code }),
      });

      if (response.ok) {
        // Refresh user data
        await checkAuth();
        return true;
      }
      return false;
    } catch (err) {
      console.error('2FA verify setup failed:', err);
      return false;
    }
  }, [checkAuth]);

  // Disable 2FA
  const disable2FA = useCallback(async (code: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/2fa/disable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code }),
      });

      if (response.ok) {
        await checkAuth();
        return true;
      }
      return false;
    } catch (err) {
      console.error('2FA disable failed:', err);
      return false;
    }
  }, [checkAuth]);

  // Get active sessions
  const getSessions = useCallback(async (): Promise<Session[]> => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/sessions`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        return data.sessions || [];
      }
      return [];
    } catch (err) {
      console.error('Get sessions failed:', err);
      return [];
    }
  }, []);

  // Revoke session
  const revokeSession = useCallback(async (sessionId: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/sessions/${sessionId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      return response.ok;
    } catch (err) {
      console.error('Revoke session failed:', err);
      return false;
    }
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    checkAuth,
    verify2FA,
    setup2FA,
    verifySetup2FA,
    disable2FA,
    getSessions,
    revokeSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
