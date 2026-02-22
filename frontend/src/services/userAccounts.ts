/**
 * User Accounts API Service
 * Handles linked MT5 accounts and trading data
 */

const API_BASE = import.meta.env.REACT_APP_BACKEND_URL || '';

export interface LinkedAccount {
  account_id: string;
  broker_id: string;
  broker_name: string;
  server: string;
  account_number: string;
  account_name: string;
  currency: string;
  leverage: string;
  linked_at: string;
  last_synced: string | null;
  is_active: boolean;
  balance: number;
  equity: number;
  margin: number;
  free_margin: number;
  profit: number;
}

export interface UserProfile {
  user_id: string;
  accounts: LinkedAccount[];
  accounts_count: number;
  can_add_more: boolean;
  max_accounts: number;
}

export interface DailyTradingData {
  date: string;
  trades_count: number;
  winning_trades: number;
  losing_trades: number;
  gross_profit: number;
  gross_loss: number;
  net_pnl: number;
  commission: number;
  swap: number;
  total_broker_cost: number;
  win_rate: number;
  avg_trade_size: number;
  largest_win: number;
  largest_loss: number;
}

export interface TradeRecord {
  ticket: string;
  symbol: string;
  type: string;
  volume: number;
  open_time: string;
  close_time: string | null;
  open_price: number;
  close_price: number | null;
  profit: number;
  commission: number;
  swap: number;
}

export interface TradingActivityStats {
  total_trades: number;
  total_lots: number;
  avg_lot_size: number;
  max_lot_size: number;
  min_lot_size: number;
  avg_trades_per_day: number;
  most_active_day: string;
  most_active_day_trades: number;
  most_active_hour: number;
  most_active_hour_trades: number;
  trading_days: number;
  most_traded_symbol: string;
  most_traded_count: number;
  symbol_breakdown: Record<string, number>;
  asian_session_trades: number;
  london_session_trades: number;
  ny_session_trades: number;
}

export interface BehaviorSnapshot {
  current_streak: number;
  current_streak_type: string;
  max_win_streak: number;
  max_loss_streak: number;
  avg_win_streak: number;
  avg_loss_streak: number;
  avg_holding_time_mins: number;
  avg_holding_time_winners: number;
  avg_holding_time_losers: number;
  min_holding_time_mins: number;
  max_holding_time_mins: number;
  avg_win_amount: number;
  avg_loss_amount: number;
  profit_factor: number;
  risk_reward_ratio: number;
  overtrading_days: number;
  revenge_trade_count: number;
  warnings: string[];
}

export interface AccountDataResponse {
  account_id: string;
  broker_name: string;
  date_range: {
    start_date: string;
    end_date: string;
  };
  summary: {
    total_pnl: number;
    total_broker_cost: number;
    total_trades: number;
    total_wins: number;
    total_losses: number;
    win_rate: number;
    trading_days: number;
    avg_daily_pnl: number;
    avg_daily_trades: number;
    cost_as_percent_of_profit: number;
  };
  daily_data: DailyTradingData[];
  activity_stats: TradingActivityStats;
  behavior_snapshot: BehaviorSnapshot;
  recent_trades: TradeRecord[];
}

export interface DatePreset {
  id: string;
  label: string;
  start_date: string;
  end_date: string;
}

// API Service
export const userAccountsService = {
  /**
   * Get user's account profile with linked accounts
   */
  async getProfile(userId: string = 'demo_user'): Promise<UserProfile> {
    const response = await fetch(`${API_BASE}/api/v1/user-accounts/profile/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  },

  /**
   * Link a new MT5 account (max 3)
   */
  async linkAccount(params: {
    userId: string;
    brokerId: string;
    brokerName: string;
    server: string;
    accountNumber: string;
    investorPassword: string;
  }): Promise<{
    success: boolean;
    message: string;
    account: LinkedAccount;
    accounts_remaining: number;
  }> {
    const queryParams = new URLSearchParams({
      broker_id: params.brokerId,
      broker_name: params.brokerName,
      server: params.server,
      account_number: params.accountNumber,
      investor_password: params.investorPassword,
    });
    
    const response = await fetch(
      `${API_BASE}/api/v1/user-accounts/link-account/${params.userId}?${queryParams}`,
      { method: 'POST' }
    );
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to link account');
    }
    
    return response.json();
  },

  /**
   * Get account trading data for date range
   */
  async getAccountData(params: {
    accountId: string;
    startDate: string;
    endDate: string;
    userId?: string;
  }): Promise<AccountDataResponse> {
    const queryParams = new URLSearchParams({
      start_date: params.startDate,
      end_date: params.endDate,
      user_id: params.userId || 'demo_user',
    });
    
    const response = await fetch(
      `${API_BASE}/api/v1/user-accounts/account-data/${params.accountId}?${queryParams}`
    );
    
    if (!response.ok) throw new Error('Failed to fetch account data');
    return response.json();
  },

  /**
   * Get date preset options
   */
  async getDatePresets(): Promise<{ presets: DatePreset[] }> {
    const response = await fetch(`${API_BASE}/api/v1/user-accounts/date-presets`);
    if (!response.ok) throw new Error('Failed to fetch presets');
    return response.json();
  },
};

export default userAccountsService;
