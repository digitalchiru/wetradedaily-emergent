export interface Trade {
  id: string;
  symbol: string;
  direction: "Long" | "Short";
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  lotSize: number;
  openTime: string;
  closeTime: string;
  commission: number;
  swap: number;
  status: "NEW" | "JOURNALED";
}

export interface JournalEntry {
  tradeId: string;
  preMarketAnalysis: string;
  postTradeReview: string;
  emotions: string;
  lessonLearned: string;
  rating: number;
  checklist: Record<string, boolean>;
}

export const mockTrades: Trade[] = [
  { id: "t1", symbol: "XAGUSD", direction: "Long", entryPrice: 116.83, exitPrice: 116.68, pnl: -148.00, lotSize: 0.2, openTime: "Jan 30, 2026, 02:33", closeTime: "Jan 30, 2026, 03:15", commission: -1.2, swap: 0, status: "NEW" },
  { id: "t2", symbol: "XAGUSD", direction: "Long", entryPrice: 116.87, exitPrice: 116.45, pnl: -158.00, lotSize: 0.2, openTime: "Jan 30, 2026, 02:32", closeTime: "Jan 30, 2026, 03:10", commission: -1.2, swap: 0, status: "NEW" },
  { id: "t3", symbol: "XAUUSD", direction: "Short", entryPrice: 5361.01, exitPrice: 5360.50, pnl: 3.77, lotSize: 0.01, openTime: "Jan 29, 2026, 23:13", closeTime: "Jan 29, 2026, 23:45", commission: -0.7, swap: 0, status: "NEW" },
  { id: "t4", symbol: "XAUUSD", direction: "Short", entryPrice: 5368.85, exitPrice: 5365.20, pnl: 11.61, lotSize: 0.03, openTime: "Jan 29, 2026, 23:09", closeTime: "Jan 29, 2026, 23:40", commission: -0.7, swap: 0, status: "NEW" },
  { id: "t5", symbol: "XAUUSD", direction: "Short", entryPrice: 5355.63, exitPrice: 5356.20, pnl: -2.00, lotSize: 0.01, openTime: "Jan 29, 2026, 23:45", closeTime: "Jan 30, 2026, 00:10", commission: -0.7, swap: 0, status: "NEW" },
  { id: "t6", symbol: "XAUUSD", direction: "Short", entryPrice: 5352.86, exitPrice: 5354.10, pnl: -4.77, lotSize: 0.01, openTime: "Jan 29, 2026, 22:30", closeTime: "Jan 29, 2026, 23:00", commission: -0.7, swap: 0, status: "NEW" },
  { id: "t7", symbol: "EURUSD", direction: "Long", entryPrice: 1.0845, exitPrice: 1.0872, pnl: 27.00, lotSize: 0.1, openTime: "Jan 28, 2026, 14:00", closeTime: "Jan 28, 2026, 16:30", commission: -0.5, swap: -0.12, status: "NEW" },
  { id: "t8", symbol: "GBPUSD", direction: "Short", entryPrice: 1.2510, exitPrice: 1.2485, pnl: 25.00, lotSize: 0.1, openTime: "Jan 28, 2026, 10:00", closeTime: "Jan 28, 2026, 12:45", commission: -0.5, swap: 0, status: "NEW" },
];

export const defaultChecklist = [
  "Checked higher timeframe",
  "Risk within limits",
  "Fits my trading plan",
  "Key levels identified",
  "Economic calendar checked",
];

export const mockEquityCurve = [
  { date: "Jan 1", equity: 10000, balance: 10000 },
  { date: "Jan 5", equity: 10120, balance: 10080 },
  { date: "Jan 10", equity: 10250, balance: 10200 },
  { date: "Jan 15", equity: 10180, balance: 10150 },
  { date: "Jan 20", equity: 10350, balance: 10300 },
  { date: "Jan 22", equity: 10100, balance: 10250 },
  { date: "Jan 25", equity: 10420, balance: 10380 },
  { date: "Jan 28", equity: 10280, balance: 10350 },
  { date: "Jan 30", equity: 10150, balance: 10200 },
];

export const mockAIInsights = [
  { type: "warning" as const, text: "Your R:R drops below 1.2 after 3 consecutive losses — consider pausing after loss streaks." },
  { type: "danger" as const, text: "Lot size increased 2.5× after your last drawdown — signs of revenge trading detected." },
  { type: "success" as const, text: "You perform 40% better during the London session — focus your trading window." },
  { type: "warning" as const, text: "Avoid trading Fridays — your expectancy is negative on Fridays (-₹320 avg)." },
  { type: "info" as const, text: "Your XAUUSD short setups have 72% win rate — this is your strongest edge." },
];
