/**
 * Broker X-Ray API Service - Updated
 * Real broker data and calculation endpoints
 */

const API_BASE = import.meta.env.REACT_APP_BACKEND_URL || '';

export interface Broker {
  id: string;
  name: string;
  logo_url: string | null;
  regulation: string;
  regulation_tier: number;
  rating: number;
  min_deposit: number;
  spread_from: number;
  spread_avg: number;
  commission: number;
  leverage: string;
  max_leverage: number;
  years_operating: number;
  fund_segregation: boolean;
  negative_balance_protection: boolean;
  regulatory_actions: number;
  mt5_servers: string[];
  mt4_servers: string[];
  supported_platforms: string[];
  best_for: string;
  tags: string[];
  execution_speed: string;
  execution_type: string;
  swap_long_eurusd: number;
  swap_short_eurusd: number;
  worst_spread: number;
  nfp_spread: number;
  stability_score: number;
  margin_percentage: number;
  trust_score: number;
  cost_score: number;
  overall_score: number;
  accepts_indian_clients: boolean;
  inr_deposit: boolean;
  deposit_methods: string[];
  withdrawal_time: string;
  instruments: number;
  forex_pairs: number;
  indices: number;
  commodities: number;
  crypto: number;
}

export interface BrokerListResponse {
  brokers: Broker[];
  total: number;
  page: number;
  page_size: number;
}

export interface CostCalculation {
  broker: string;
  spread_per_trade: number;
  commission_per_trade: number;
  swap_per_trade: number;
  slippage_per_trade: number;
  total_per_trade: number;
  monthly_spread: number;
  monthly_commission: number;
  monthly_swap: number;
  monthly_slippage: number;
  total_monthly_cost: number;
  cost_percentage: number;
  total_trades: number;
}

export interface StrategyAnalysis {
  broker: string;
  cost_per_trade: number;
  trades_per_month: number;
  monthly_cost_impact: number;
  expected_r: number;
  edge_before_costs: number;
  edge_after_costs: number;
  edge_erosion_percent: number;
  breakeven_winrate: number;
  original_winrate: number;
  strategy_viable: boolean;
}

export interface CapitalRequirements {
  broker: string;
  leverage: string;
  min_deposit_broker: number;
  margin_required_usd: number;
  min_capital_2pct_rule: number;
  min_capital_1pct_rule: number;
  recommended_safe_capital: number;
  starter_usd: number;
  comfortable_usd: number;
  professional_usd: number;
  starter_inr: number;
  comfortable_inr: number;
  professional_inr: number;
  risk_amount: number;
}

export interface MT5ConnectionRequest {
  broker_name: string;
  server: string;
  account_id: string;
  investor_password: string;
}

export interface MT5ConnectionResponse {
  success: boolean;
  message: string;
  connection_id?: string;
  account_info?: {
    login: string;
    name: string;
    server: string;
    currency: string;
    balance: number;
    equity: number;
    margin: number;
    free_margin: number;
    leverage: string;
    profit: number;
  };
}

export interface CommunityPost {
  id: string;
  author: string;
  avatar: string;
  title: string;
  description: string;
  symbol?: string;
  direction?: string;
  likes: number;
  upvotes: number;
  created_at: string;
  is_official: boolean;
  is_pinned: boolean;
}

export interface CommunityFeedResponse {
  posts: CommunityPost[];
  trending_setups: string[];
  trending_brokers: string[];
  top_performers: string[];
}

// API Functions
export const brokerXrayService = {
  /**
   * Get list of suggested brokers
   */
  async getSuggestedBrokers(params?: {
    page?: number;
    page_size?: number;
    filter_tags?: string;
    search?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
  }): Promise<BrokerListResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.page_size) queryParams.set('page_size', params.page_size.toString());
    if (params?.filter_tags) queryParams.set('filter_tags', params.filter_tags);
    if (params?.search) queryParams.set('search', params.search);
    if (params?.sort_by) queryParams.set('sort_by', params.sort_by);
    if (params?.sort_order) queryParams.set('sort_order', params.sort_order);
    
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/suggested?${queryParams}`);
    if (!response.ok) throw new Error('Failed to fetch brokers');
    return response.json();
  },

  /**
   * Get broker details by ID
   */
  async getBrokerDetails(brokerId: string): Promise<Broker> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/broker/${brokerId}`);
    if (!response.ok) throw new Error('Broker not found');
    return response.json();
  },

  /**
   * Get MT5/MT4 servers for a broker
   */
  async getBrokerServers(brokerId: string): Promise<{
    broker_id: string;
    broker_name: string;
    mt5_servers: string[];
    mt4_servers: string[];
    supported_platforms: string[];
  }> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/servers/${brokerId}`);
    if (!response.ok) throw new Error('Failed to fetch servers');
    return response.json();
  },

  /**
   * Calculate trading costs
   */
  async calculateCosts(params: {
    broker_id: string;
    account_size: number;
    lot_size: number;
    trades_per_day: number;
    days_per_month: number;
    holding_type: 'intraday' | 'swing' | 'position';
  }): Promise<CostCalculation> {
    const queryParams = new URLSearchParams({
      broker_id: params.broker_id,
      account_size: params.account_size.toString(),
      lot_size: params.lot_size.toString(),
      trades_per_day: params.trades_per_day.toString(),
      days_per_month: params.days_per_month.toString(),
      holding_type: params.holding_type,
    });
    
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/calculate-costs?${queryParams}`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to calculate costs');
    return response.json();
  },

  /**
   * Analyze strategy edge with broker costs
   */
  async analyzeStrategy(params: {
    broker_id: string;
    win_rate: number;
    risk_reward: number;
    trades_per_month: number;
    risk_per_trade: number;
  }): Promise<StrategyAnalysis> {
    const queryParams = new URLSearchParams({
      broker_id: params.broker_id,
      win_rate: params.win_rate.toString(),
      risk_reward: params.risk_reward.toString(),
      trades_per_month: params.trades_per_month.toString(),
      risk_per_trade: params.risk_per_trade.toString(),
    });
    
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/strategy-analysis?${queryParams}`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to analyze strategy');
    return response.json();
  },

  /**
   * Get capital requirements
   */
  async getCapitalRequirements(params: {
    broker_id: string;
    lot_size: number;
    stop_loss_pips: number;
  }): Promise<CapitalRequirements> {
    const queryParams = new URLSearchParams({
      broker_id: params.broker_id,
      lot_size: params.lot_size.toString(),
      stop_loss_pips: params.stop_loss_pips.toString(),
    });
    
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/capital-requirements?${queryParams}`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to get capital requirements');
    return response.json();
  },

  /**
   * Connect MT5 account
   */
  async connectMT5Account(request: MT5ConnectionRequest): Promise<MT5ConnectionResponse> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Connection failed');
    return response.json();
  },

  /**
   * Get community feed
   */
  async getCommunityFeed(page = 1, pageSize = 20): Promise<CommunityFeedResponse> {
    const response = await fetch(
      `${API_BASE}/api/v1/broker-xray/community/feed?page=${page}&page_size=${pageSize}`
    );
    if (!response.ok) throw new Error('Failed to fetch feed');
    return response.json();
  },

  /**
   * Like a community post
   */
  async likePost(postId: string): Promise<{ success: boolean; message: string; new_likes: number }> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/community/post/${postId}/like`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to like post');
    return response.json();
  },

  /**
   * Upvote a community post
   */
  async upvotePost(postId: string): Promise<{ success: boolean; message: string; new_upvotes: number }> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/community/post/${postId}/upvote`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to upvote post');
    return response.json();
  },
};

export default brokerXrayService;
