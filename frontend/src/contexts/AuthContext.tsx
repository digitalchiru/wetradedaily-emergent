import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { apiService } from '@/services/api';
import type { User, Subscription } from '@/types';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  supabaseUser: SupabaseUser | null;
  subscription: Subscription | null;
  loading: boolean;
  error: string | null;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
  hasActiveSubscription: boolean;
  canAccessTradeRoom: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncUserWithBackend = useCallback(async (token: string) => {
    try {
      apiService.setToken(token);
      const userData = await apiService.syncSupabaseUser() as User;
      setUser(userData);
      
      // Try to get subscription status
      try {
        const subData = await apiService.getSubscriptionStatus() as Subscription;
        setSubscription(subData);
      } catch (subError) {
        console.log('No subscription found');
      }
    } catch (err) {
      console.error('Failed to sync user with backend:', err);
    }
  }, []);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      
      if (session?.access_token) {
        syncUserWithBackend(session.access_token);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setSupabaseUser(session?.user ?? null);
        
        if (session?.access_token) {
          await syncUserWithBackend(session.access_token);
        } else {
          setUser(null);
          setSubscription(null);
          apiService.setToken(null);
        }
        
        setLoading(false);
      }
    );

    return () => {
      authSubscription.unsubscribe();
    };
  }, [syncUserWithBackend]);

  const signUp = async (email: string, password: string, fullName?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      
      if (error) throw error;
      
      if (data.session?.access_token) {
        await syncUserWithBackend(data.session.access_token);
      }
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      
      if (data.session?.access_token) {
        await syncUserWithBackend(data.session.access_token);
      }
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await apiService.logout();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setSubscription(null);
      apiService.setToken(null);
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    if (session?.access_token) {
      await syncUserWithBackend(session.access_token);
    }
  };

  const isAuthenticated = !!session && !!user;
  const hasActiveSubscription = subscription?.status === 'active' || subscription?.status === 'trial';
  const canAccessTradeRoom = isAuthenticated && hasActiveSubscription;

  const value = {
    session,
    user,
    supabaseUser,
    subscription,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    refreshUser,
    isAuthenticated,
    hasActiveSubscription,
    canAccessTradeRoom,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
