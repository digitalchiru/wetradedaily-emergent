export type RiskLevel = "Low" | "Medium" | "High";

export interface AlgoMetrics {
  return30d: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  sharpeRatio: number;
  avgRR: string;
  tradeFrequency: string;
  maxConsecutiveLoss: number;
}

export interface Algo {
  id: string;
  name: string;
  risk: RiskLevel;
  minCapital: number;
  type: string;
  timeframe: string;
  pairs: string[];
  brokerConditions: string;
  metrics: AlgoMetrics;
  riskProfile: {
    category: RiskLevel;
    equitySwings: string;
    bestConditions: string;
    worstConditions: string;
  };
  capitalRequirements: {
    recommended: string;
    maxRiskPerTrade: string;
    lotScaling: string;
  };
  logicSummary: string;
  livePerformanceUrl?: string;
}

export const algos: Algo[] = [
  {
    id: "liquidity-breakout-pro",
    name: "Liquidity Breakout Pro",
    risk: "Medium",
    minCapital: 50000,
    type: "Liquidity Based",
    timeframe: "M15 / H1",
    pairs: ["XAUUSD", "EURUSD", "GBPUSD"],
    brokerConditions: "ECN with spread < 2 pips on Gold",
    metrics: {
      return30d: 8.4, maxDrawdown: 4.2, winRate: 63, profitFactor: 1.72,
      sharpeRatio: 1.38, avgRR: "1:1.8", tradeFrequency: "3-5 per week", maxConsecutiveLoss: 4,
    },
    riskProfile: { category: "Medium", equitySwings: "Moderate", bestConditions: "Trending markets with clear liquidity zones", worstConditions: "Choppy consolidation with no clear direction" },
    capitalRequirements: { recommended: "₹50,000+", maxRiskPerTrade: "1%", lotScaling: "Dynamic" },
    logicSummary: "Identifies liquidity sweeps followed by structural continuation. Uses ATR-based volatility filter and time-session filter to avoid low-volume periods.",
    livePerformanceUrl: "#",
  },
  {
    id: "mean-reversion-alpha",
    name: "Mean Reversion Alpha",
    risk: "Low",
    minCapital: 30000,
    type: "Mean Reversion",
    timeframe: "H1 / H4",
    pairs: ["EURUSD", "USDJPY", "AUDUSD"],
    brokerConditions: "Standard account, swap-free preferred",
    metrics: {
      return30d: 5.1, maxDrawdown: 2.8, winRate: 71, profitFactor: 2.1,
      sharpeRatio: 1.65, avgRR: "1:1.2", tradeFrequency: "2-3 per week", maxConsecutiveLoss: 3,
    },
    riskProfile: { category: "Low", equitySwings: "Low", bestConditions: "Ranging and mean-reverting markets", worstConditions: "Strong trending breakouts" },
    capitalRequirements: { recommended: "₹30,000+", maxRiskPerTrade: "0.75%", lotScaling: "Fixed" },
    logicSummary: "Detects overextension from dynamic mean using Bollinger Band deviation and RSI divergence. Enters on exhaustion candles with tight stop management.",
  },
  {
    id: "trend-momentum-x",
    name: "Trend Momentum X",
    risk: "High",
    minCapital: 75000,
    type: "Trend Following",
    timeframe: "H4 / D1",
    pairs: ["XAUUSD", "GBPJPY", "USDJPY"],
    brokerConditions: "ECN, low commission, leverage 1:100+",
    metrics: {
      return30d: 14.2, maxDrawdown: 8.5, winRate: 48, profitFactor: 1.95,
      sharpeRatio: 1.12, avgRR: "1:2.8", tradeFrequency: "5-8 per week", maxConsecutiveLoss: 6,
    },
    riskProfile: { category: "High", equitySwings: "High", bestConditions: "Strong directional moves and momentum", worstConditions: "Low volatility, sideways markets" },
    capitalRequirements: { recommended: "₹75,000+", maxRiskPerTrade: "1.5%", lotScaling: "Dynamic" },
    logicSummary: "Captures momentum breakouts using multi-timeframe trend alignment. Entries triggered by volume-confirmed structure breaks with trailing stop logic.",
  },
  {
    id: "session-scalper-v2",
    name: "Session Scalper V2",
    risk: "Medium",
    minCapital: 40000,
    type: "Breakout",
    timeframe: "M5 / M15",
    pairs: ["XAUUSD", "EURUSD"],
    brokerConditions: "ECN, ultra-low spread, fast execution",
    metrics: {
      return30d: 6.8, maxDrawdown: 3.6, winRate: 58, profitFactor: 1.54,
      sharpeRatio: 1.28, avgRR: "1:1.5", tradeFrequency: "8-12 per week", maxConsecutiveLoss: 5,
    },
    riskProfile: { category: "Medium", equitySwings: "Moderate", bestConditions: "London & NY session overlap volatility", worstConditions: "Asian session flat ranges" },
    capitalRequirements: { recommended: "₹40,000+", maxRiskPerTrade: "1%", lotScaling: "Fixed" },
    logicSummary: "Trades session-open breakouts with pre-market range detection. Filters entries using volume delta and institutional order flow zones.",
  },
  {
    id: "smart-structure-engine",
    name: "Smart Structure Engine",
    risk: "Low",
    minCapital: 25000,
    type: "Liquidity Based",
    timeframe: "H1 / H4",
    pairs: ["EURUSD", "GBPUSD", "USDCHF"],
    brokerConditions: "Standard or ECN, any leverage",
    metrics: {
      return30d: 4.6, maxDrawdown: 2.1, winRate: 67, profitFactor: 2.35,
      sharpeRatio: 1.82, avgRR: "1:1.4", tradeFrequency: "2-4 per week", maxConsecutiveLoss: 3,
    },
    riskProfile: { category: "Low", equitySwings: "Low", bestConditions: "Clean structural patterns with clear levels", worstConditions: "News-driven spike environments" },
    capitalRequirements: { recommended: "₹25,000+", maxRiskPerTrade: "0.5%", lotScaling: "Conservative" },
    logicSummary: "Maps market structure shifts using break-of-structure (BOS) and change-of-character (CHoCH) patterns. Enters at order blocks with confluence from FVGs.",
  },
];
