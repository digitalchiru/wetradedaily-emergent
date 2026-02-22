/**
 * Performance Lab Data - Types and Mock Data
 */

export interface Trade {
  id: string;
  ticket_id: string;
  account_id: string;
  symbol: string;
  direction: "buy" | "sell";
  lot_size: number;
  entry_price: number;
  exit_price: number;
  stop_loss?: number;
  take_profit?: number;
  open_time: string;
  close_time: string;
  commission: number;
  swap: number;
  profit: number;
  session: "Asia" | "London" | "NY" | "Overlap";
  risk_percent: number;
  r_multiple: number;
  trade_duration_minutes: number;
  journal_status: "NEW" | "JOURNALED";
}

export interface JournalEntry {
  id: string;
  trade_id: string;
  pre_market_analysis: string;
  post_trade_review: string;
  emotions_during_trade: string;
  lesson_learned: string;
  trade_rating: number;
  checklist: Record<string, boolean>;
  setup_type?: string;
  tags: string[];
  created_at: string;
  updated_at?: string;
}

export interface MT5Account {
  id: string;
  user_id: string;
  broker: string;
  account_id: string;
  account_type: string;
  balance: number;
  equity: number;
  margin: number;
  free_margin: number;
  margin_level: number;
  is_connected: boolean;
  last_synced: string;
  health: "Good" | "Warning" | "Critical";
}

export interface OverviewMetrics {
  total_return_percent: number;
  monthly_return_percent: number;
  max_drawdown_percent: number;
  current_drawdown_percent: number;
  win_rate_percent: number;
  profit_factor: number;
  avg_rr: number;
  total_trades: number;
}

export interface EquityCurvePoint {
  date: string;
  equity: number;
  balance: number;
}

export interface RiskMetrics {
  risk_per_trade: number;
  lot_consistency: number;
  consecutive_losses: number;
  largest_single_loss_percent: number;
  margin_usage_percent: number;
  overleveraging_flag: boolean;
}

export interface BehaviorFlag {
  name: string;
  detected: boolean;
  severity: "clear" | "warning" | "detected";
  description?: string;
}

export interface RiskStabilityData {
  score: number;
  metrics: RiskMetrics;
  behavior_flags: BehaviorFlag[];
  recommendation: string;
}

export interface AIInsight {
  type: "success" | "warning" | "danger" | "info";
  title: string;
  description: string;
  action?: string;
}

export interface ConsistencyGrade {
  grade: string;
  score: number;
  monthly_consistency: number;
  positive_weeks: number;
  negative_weeks: number;
  best_month: string;
  worst_month: string;
  std_deviation_normalized: number;
}

export interface InsightsData {
  consistency: ConsistencyGrade;
  insights: AIInsight[];
}

export const defaultChecklist = [
  "Checked higher timeframe",
  "Risk within limits",
  "Fits my trading plan",
  "Key levels identified",
  "Economic calendar checked",
];

export const setupTypes = [
  "Break of Structure",
  "Order Block",
  "Fair Value Gap",
  "Liquidity Sweep",
  "Supply/Demand Zone",
  "Trend Continuation",
  "Reversal Setup",
  "Other",
];

export const supportedBrokers = [
  { id: "exness", name: "Exness" },
  { id: "icmarkets", name: "IC Markets" },
  { id: "pepperstone", name: "Pepperstone" },
  { id: "xm", name: "XM Global" },
  { id: "fxtm", name: "FXTM" },
  { id: "octafx", name: "OctaFX" },
  { id: "fbs", name: "FBS" },
  { id: "roboforex", name: "RoboForex" },
];
