/**
 * Trade Room Type Definitions
 * All TypeScript interfaces for the Trade Room feature
 */

// ============================================
// OHLC & Chart Data Types
// ============================================

export interface OHLCCandle {
  time: number;      // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ChartData {
  symbol: string;
  timeframe: string;
  candles: OHLCCandle[];
}

// ============================================
// Watchlist Types
// ============================================

export interface WatchlistItem {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  isFavorite?: boolean;
}

// ============================================
// Market Bias Types
// ============================================

export type BiasDirection = 'bullish' | 'bearish' | 'neutral';

export interface MarketBias {
  direction: BiasDirection;
  strength: number;  // 0-100
  reasoning: string;
}

// ============================================
// SMC Analysis Types
// ============================================

export type TrendType = 'uptrend' | 'downtrend' | 'ranging';

export interface MarketStructure {
  trend: TrendType;
  lastHigherHigh?: number;
  lastHigherLow?: number;
  lastLowerHigh?: number;
  lastLowerLow?: number;
  breakOfStructure: boolean;
  changeOfCharacter: boolean;
  description: string;
}

export type LiquidityType = 'buy-side' | 'sell-side';
export type ZoneStrength = 'strong' | 'moderate' | 'weak';

export interface LiquidityZone {
  type: LiquidityType;
  price: number;
  touches: number;
  strength: ZoneStrength;
  distance: number;  // percentage from current price
}

export interface FairValueGap {
  type: 'bullish' | 'bearish';
  highPrice: number;
  lowPrice: number;
  midPrice: number;
  filled: boolean;
  fillPercentage: number;
  age: string;  // e.g., "2h ago"
}

export type OrderBlockType = 'bullish' | 'bearish';

export interface OrderBlock {
  type: OrderBlockType;
  highPrice: number;
  lowPrice: number;
  origin: string;  // e.g., "swing low"
  mitigated: boolean;
  strength: ZoneStrength;
}

export type PriceZone = 'premium' | 'equilibrium' | 'discount';

export interface PremiumDiscount {
  currentZone: PriceZone;
  equilibriumPrice: number;
  premiumThreshold: number;
  discountThreshold: number;
  percentageFromEQ: number;
  recommendation: string;
}

// ============================================
// Risk Model Types
// ============================================

export interface RiskModel {
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskRewardRatio: number;
  positionSize?: number;
  riskPercentage: number;
  potentialProfit: number;
  potentialLoss: number;
}

// ============================================
// Full SMC Analysis Response
// ============================================

export interface SMCAnalysis {
  symbol: string;
  timeframe: string;
  timestamp: number;
  bias: MarketBias;
  marketStructure: MarketStructure;
  liquidityZones: LiquidityZone[];
  fairValueGaps: FairValueGap[];
  orderBlocks: OrderBlock[];
  premiumDiscount: PremiumDiscount;
  riskModel: RiskModel;
  confidenceScore: number;  // 0-100
}

// ============================================
// API Response Types
// ============================================

export interface APIResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

// ============================================
// Component Props Types
// ============================================

export interface TimeframeSelectorProps {
  selected: string;
  onChange: (timeframe: string) => void;
  timeframes?: string[];
}

export interface WatchlistProps {
  items: WatchlistItem[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
  onToggleFavorite?: (symbol: string) => void;
}

export interface SMCPanelProps {
  symbol: string;
  timeframe: string;
  analysis: SMCAnalysis | null;
  loading?: boolean;
}
