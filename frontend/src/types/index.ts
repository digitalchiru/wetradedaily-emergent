// User Types
export interface User {
  id: string;
  user_id: string;
  email: string;
  full_name?: string;
  role: UserRole;
  subscription_status: SubscriptionStatus;
  email_verified: boolean;
  created_at: string;
  last_login?: string;
}

export type UserRole = 'admin' | 'paid_user' | 'free_user';
export type SubscriptionStatus = 'active' | 'expired' | 'trial' | 'blocked';

export interface UserPreferences {
  theme: 'dark' | 'light';
  default_timeframe: string;
  favorite_symbols: string[];
  notifications_enabled: boolean;
  email_notifications: boolean;
  trading_alerts: boolean;
}

// Subscription Types
export interface Subscription {
  id: string;
  user_id: string;
  plan: 'yearly' | 'lifetime';
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  starts_at?: string;
  expires_at?: string;
  auto_renew: boolean;
}

// Market Types
export interface TickerData {
  symbol: string;
  price: number;
  change: number;
  change_percent: number;
  high_24h: number;
  low_24h: number;
  volume: number;
  timestamp: string;
}

export interface MarketStructure {
  symbol: string;
  timeframe: string;
  bias: 'Bullish' | 'Bearish' | 'Neutral';
  trend: string;
  key_levels: KeyLevel[];
  risk_model?: RiskModel;
  confidence_score: number;
  notes?: string;
}

export interface KeyLevel {
  type: string;
  price: number;
  strength?: string;
  timeframe?: string;
}

export interface RiskModel {
  entry_zone: [number, number];
  stop_loss: number;
  target_1: number;
  target_2?: number;
  target_3?: number;
  risk_reward_ratio?: number;
}

export interface LiquidityZone {
  id: string;
  symbol: string;
  timeframe: string;
  type: 'buy_side' | 'sell_side';
  price_low: number;
  price_high: number;
  strength: string;
  swept: boolean;
}

export interface FairValueGap {
  id: string;
  symbol: string;
  timeframe: string;
  type: 'bullish' | 'bearish';
  high: number;
  low: number;
  filled_percent: number;
}

export interface OrderBlock {
  id: string;
  symbol: string;
  timeframe: string;
  type: 'bullish' | 'bearish';
  high: number;
  low: number;
  strength: string;
  mitigated: boolean;
}

export interface PremiumDiscount {
  symbol: string;
  timeframe: string;
  equilibrium: number;
  premium_zone: [number, number];
  discount_zone: [number, number];
  current_zone: 'premium' | 'discount' | 'equilibrium';
}

// Analytics Types
export interface AnalyticsEvent {
  session_id: string;
  event_type: string;
  event_name: string;
  event_data?: Record<string, any>;
  page_url?: string;
  referrer?: string;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
