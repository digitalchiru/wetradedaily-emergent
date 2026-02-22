/**
 * Broker X-Ray API Service
 * Handles all broker-related API calls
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
  commission: number;
  leverage: string;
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
  swap_long: number;
  swap_short: number;
  worst_spread: number;
  nfp_spread: number;
  stability_score: number;
  margin_percentage: number;
  trust_score: number;
  cost_score: number;
  overall_score: number;
}

export interface BrokerListResponse {
  brokers: Broker[];
  total: number;
  page: number;
  page_size: number;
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

export interface TradingStats {
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  win_rate: number;
  net_profit: number;
  gross_profit: number;
  gross_loss: number;
  total_commission: number;
  total_swap: number;
  largest_win: number;
  largest_loss: number;
  avg_win: number;
  avg_loss: number;
  max_win_streak: number;
  max_loss_streak: number;
  avg_holding_time_minutes: number;
  most_traded_symbol: string;
  most_traded_count: number;
}

export interface CommunityPost {
  id: string;
  author: string;
  avatar: string;
  title: string;
  description: string;
  symbol?: string;
  direction?: string;
  chart_url?: string;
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
   * Get trading statistics for connected account
   */
  async getAccountStats(connectionId: string): Promise<TradingStats> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/account/${connectionId}/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  /**
   * Get trade history for connected account
   */
  async getTradeHistory(connectionId: string, page = 1, pageSize = 50): Promise<{
    connection_id: string;
    trades: any[];
    page: number;
    page_size: number;
    total: number;
  }> {
    const response = await fetch(
      `${API_BASE}/api/v1/broker-xray/account/${connectionId}/history?page=${page}&page_size=${pageSize}`
    );
    if (!response.ok) throw new Error('Failed to fetch history');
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

  /**
   * Get user's connected broker accounts
   */
  async getUserConnections(userId = 'demo_user'): Promise<{
    user_id: string;
    connections: any[];
    message: string;
  }> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/user/connections?user_id=${userId}`);
    if (!response.ok) throw new Error('Failed to fetch connections');
    return response.json();
  },

  /**
   * Disconnect a broker account
   */
  async disconnectAccount(connectionId: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE}/api/v1/broker-xray/user/connections/${connectionId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to disconnect');
    return response.json();
  },
};

export default brokerXrayService;
