/**
 * Dashboard Service
 * API calls for the main dashboard
 */

const API_BASE = `${import.meta.env.REACT_APP_BACKEND_URL || ""}/api/v1/dashboard`;

export interface QuickStat {
  label: string;
  value: string;
  change?: string;
  trend: "up" | "down" | "neutral";
}

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  stats?: QuickStat[];
  badge?: string;
  color: string;
}

export interface MarketTicker {
  symbol: string;
  price: number;
  change_percent: number;
}

export interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
  icon: string;
  color: string;
}

export interface PerformanceSnapshot {
  equity_curve: { date: string; value: number }[];
  weekly_stats: {
    total_trades: number;
    winners: number;
    losers: number;
    pnl: string;
    best_trade: string;
    worst_trade: string;
  };
}

export interface DashboardData {
  greeting: string;
  account_summary: {
    balance: number;
    equity: number;
    margin_used: number;
    free_margin: number;
    account_type: string;
    broker: string;
    account_id: string;
    is_connected: boolean;
  };
  quick_stats: QuickStat[];
  feature_cards: FeatureCard[];
  market_tickers: MarketTicker[];
  recent_activity: RecentActivity[];
  performance_snapshot: PerformanceSnapshot;
}

class DashboardService {
  private async request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Request failed");
    return response.json();
  }

  async getDashboardData(): Promise<DashboardData> {
    return this.request("");
  }

  async getMarketTickers(): Promise<{ tickers: MarketTicker[] }> {
    return this.request("/market-tickers");
  }

  async getQuickStats(): Promise<{ stats: QuickStat[] }> {
    return this.request("/quick-stats");
  }

  async getRecentActivity(): Promise<{ activities: RecentActivity[] }> {
    return this.request("/recent-activity");
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;
