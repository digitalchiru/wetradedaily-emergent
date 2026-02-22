/**
 * Demo Auth Context
 * Provides demo authentication for testing without Supabase
 * Stores session in localStorage for persistence
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

// Demo user types
export interface DemoUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'paid_user' | 'free_user';
  subscriptionStatus: 'active' | 'trial' | 'expired' | 'none';
  avatar?: string;
}

interface DemoAuthContextType {
  user: DemoUser | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  hasActiveSubscription: boolean;
  canAccessTradeRoom: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInAsDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const DEMO_STORAGE_KEY = 'wetradedaily_demo_session';

// Demo user for instant access
const DEMO_USER: DemoUser = {
  id: 'demo-user-001',
  email: 'demo@wetradedaily.com',
  fullName: 'Demo Trader',
  role: 'paid_user',
  subscriptionStatus: 'active',
  avatar: undefined,
};

// Demo credentials that work
const DEMO_CREDENTIALS = [
  { email: 'demo@wetradedaily.com', password: 'demo123' },
  { email: 'test@example.com', password: 'test123' },
];

const DemoAuthContext = createContext<DemoAuthContextType | undefined>(undefined);

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(DEMO_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed);
      } catch (e) {
        localStorage.removeItem(DEMO_STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  // Save session to localStorage when user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    }
  }, [user]);

  // Simulate network delay
  const simulateDelay = (ms: number = 500) => 
    new Promise(resolve => setTimeout(resolve, ms));

  // Sign in with email/password
  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    await simulateDelay(800);
    
    // Check demo credentials
    const validCred = DEMO_CREDENTIALS.find(
      c => c.email.toLowerCase() === email.toLowerCase() && c.password === password
    );
    
    if (validCred || password === 'demo123') {
      // Create user from email
      const newUser: DemoUser = {
        id: `user-${Date.now()}`,
        email: email,
        fullName: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        role: 'paid_user',
        subscriptionStatus: 'active',
      };
      setUser(newUser);
      setLoading(false);
      return;
    }
    
    setError('Invalid credentials. Try demo@wetradedaily.com / demo123');
    setLoading(false);
    throw new Error('Invalid credentials. Try demo@wetradedaily.com / demo123');
  }, []);

  // Sign up - creates a demo account instantly
  const signUp = useCallback(async (email: string, _password: string, fullName: string) => {
    setLoading(true);
    setError(null);
    
    await simulateDelay(800);
    
    const newUser: DemoUser = {
      id: `user-${Date.now()}`,
      email: email,
      fullName: fullName || email.split('@')[0],
      role: 'paid_user',
      subscriptionStatus: 'trial', // New users get trial
    };
    
    setUser(newUser);
    setLoading(false);
  }, []);

  // Sign in with Google - instant demo login
  const signInWithGoogle = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    await simulateDelay(600);
    
    // Create a Google-style demo user
    const googleUser: DemoUser = {
      id: `google-${Date.now()}`,
      email: 'trader@gmail.com',
      fullName: 'Google Trader',
      role: 'paid_user',
      subscriptionStatus: 'active',
      avatar: 'https://ui-avatars.com/api/?name=GT&background=22c55e&color=fff',
    };
    
    setUser(googleUser);
    setLoading(false);
  }, []);

  // Instant demo access
  const signInAsDemo = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    await simulateDelay(400);
    
    setUser(DEMO_USER);
    setLoading(false);
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    setLoading(true);
    await simulateDelay(300);
    setUser(null);
    setLoading(false);
  }, []);

  // Reset password - just shows success
  const resetPassword = useCallback(async (_email: string) => {
    setLoading(true);
    await simulateDelay(500);
    setLoading(false);
    // In demo mode, this is a no-op
  }, []);

  const isAuthenticated = !!user;
  const hasActiveSubscription = user?.subscriptionStatus === 'active' || user?.subscriptionStatus === 'trial';
  const canAccessTradeRoom = isAuthenticated; // In demo mode, all authenticated users can access

  const value: DemoAuthContextType = {
    user,
    loading,
    error,
    isAuthenticated,
    hasActiveSubscription,
    canAccessTradeRoom,
    signIn,
    signUp,
    signInWithGoogle,
    signInAsDemo,
    signOut,
    resetPassword,
  };

  return (
    <DemoAuthContext.Provider value={value}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  const context = useContext(DemoAuthContext);
  if (context === undefined) {
    throw new Error('useDemoAuth must be used within a DemoAuthProvider');
  }
  return context;
}

export default DemoAuthContext;
