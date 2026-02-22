export interface TickerItem {
  symbol: string;
  price: string;
  change: number;
}

export interface WatchlistItem {
  symbol: string;
  change: number;
  trend: "Bullish" | "Bearish" | "Neutral";
  trendScore: number;
  liquidity: number;
  liquidityStrength: "Strong" | "Moderate" | "Weak";
}

export interface LiquidityLevel {
  level: string;
  price: string;
  status: "untested" | "tested" | "swept";
}

export interface FVGItem {
  type: "Bearish" | "Bullish";
  top: string;
  bottom: string;
  mid: string;
  size: number;
  filled: number;
}

export const tickerData: TickerItem[] = [
  { symbol: "BTCUSDT", price: "104,521.30", change: 1.24 },
  { symbol: "ETHUSDT", price: "2,517.85", change: -0.38 },
  { symbol: "SOLUSDT", price: "172.43", change: 3.15 },
  { symbol: "XRPUSDT", price: "2.5412", change: 0.87 },
  { symbol: "AAVEUSDT", price: "264.20", change: -1.52 },
  { symbol: "DOGEUSDT", price: "0.2534", change: 2.41 },
  { symbol: "ADAUSDT", price: "0.7821", change: -0.65 },
  { symbol: "BNBUSDT", price: "685.30", change: 0.93 },
  { symbol: "AVAXUSDT", price: "38.72", change: 1.78 },
  { symbol: "DOTUSDT", price: "7.15", change: -2.10 },
];

export const watchlistData: WatchlistItem[] = [
  { symbol: "BTCUSDT", change: 1.24, trend: "Bullish", trendScore: 82, liquidity: 78, liquidityStrength: "Strong" },
  { symbol: "ETHUSDT", change: -0.38, trend: "Bearish", trendScore: 35, liquidity: 62, liquidityStrength: "Moderate" },
  { symbol: "SOLUSDT", change: 3.15, trend: "Bullish", trendScore: 91, liquidity: 85, liquidityStrength: "Strong" },
  { symbol: "XRPUSDT", change: 0.87, trend: "Bullish", trendScore: 68, liquidity: 55, liquidityStrength: "Moderate" },
  { symbol: "AAVEUSDT", change: -1.52, trend: "Bearish", trendScore: 28, liquidity: 42, liquidityStrength: "Weak" },
  { symbol: "DOGEUSDT", change: 2.41, trend: "Bullish", trendScore: 74, liquidity: 60, liquidityStrength: "Moderate" },
];

export const liquidityLevels: LiquidityLevel[] = [
  { level: "LON H", price: "105,200", status: "untested" },
  { level: "Asia H", price: "104,800", status: "tested" },
  { level: "EQH", price: "104,650", status: "untested" },
  { level: "EQL", price: "103,900", status: "swept" },
  { level: "Asia L", price: "103,500", status: "tested" },
  { level: "LON L", price: "103,100", status: "untested" },
];

export const fvgData: FVGItem[] = [
  { type: "Bearish", top: "105,120", bottom: "104,890", mid: "105,005", size: 0.22, filled: 35 },
  { type: "Bullish", top: "103,750", bottom: "103,480", mid: "103,615", size: 0.26, filled: 60 },
  { type: "Bearish", top: "106,200", bottom: "105,950", mid: "106,075", size: 0.24, filled: 10 },
];

export const timeframes = ["1m", "5m", "15m", "1H", "4H", "1D"] as const;

export const smcContextBadges = [
  { label: "Trend", value: "Bullish", color: "bullish" as const },
  { label: "Liq", value: "78%", color: "bullish" as const },
  { label: "Mom", value: "Strong", color: "bullish" as const },
  { label: "Session", value: "London", color: "neutral" as const },
  { label: "Vol", value: "High", color: "warning" as const },
];
