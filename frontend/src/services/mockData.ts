/**
 * Mock Data Service
 * Provides demo data for Trade Room components
 * Structured to mirror real API responses for easy future integration
 */

import type {
  OHLCCandle,
  WatchlistItem,
  SMCAnalysis,
  MarketBias,
  MarketStructure,
  LiquidityZone,
  FairValueGap,
  OrderBlock,
  PremiumDiscount,
  RiskModel,
} from '@/types/tradeRoom';

// ============================================
// Helper Functions
// ============================================

/**
 * Generates realistic OHLC candle data
 * @param basePrice - Starting price
 * @param count - Number of candles to generate
 * @param volatility - Price movement volatility (0-1)
 */
function generateCandles(
  basePrice: number,
  count: number,
  volatility: number = 0.02
): OHLCCandle[] {
  const candles: OHLCCandle[] = [];
  let currentPrice = basePrice;
  const now = Math.floor(Date.now() / 1000);
  const hourInSeconds = 3600;

  for (let i = count - 1; i >= 0; i--) {
    const time = now - i * hourInSeconds;
    const change = (Math.random() - 0.5) * 2 * volatility * currentPrice;
    const open = currentPrice;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * volatility * currentPrice * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * currentPrice * 0.5;
    const volume = Math.random() * 100 + 10;

    candles.push({
      time,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: parseFloat(volume.toFixed(2)),
    });

    currentPrice = close;
  }

  return candles;
}

// ============================================
// Mock Data Constants
// ============================================

export const MOCK_WATCHLIST: WatchlistItem[] = [
  { symbol: 'BTCUSDT', price: 68250.00, change24h: 2.35, volume24h: 1250000000, high24h: 69100, low24h: 66800, isFavorite: true },
  { symbol: 'ETHUSDT', price: 1985.50, change24h: 1.82, volume24h: 580000000, high24h: 2015, low24h: 1945, isFavorite: true },
  { symbol: 'SOLUSDT', price: 148.25, change24h: -0.45, volume24h: 125000000, high24h: 152, low24h: 145, isFavorite: false },
  { symbol: 'XRPUSDT', price: 0.5234, change24h: 3.12, volume24h: 89000000, high24h: 0.54, low24h: 0.505, isFavorite: false },
  { symbol: 'BNBUSDT', price: 625.80, change24h: -1.25, volume24h: 156000000, high24h: 638, low24h: 618, isFavorite: false },
  { symbol: 'DOGEUSDT', price: 0.0982, change24h: 5.67, volume24h: 45000000, high24h: 0.102, low24h: 0.092, isFavorite: false },
];

// Pre-generated candle data for each symbol
const CANDLE_CACHE: Record<string, OHLCCandle[]> = {};

// ============================================
// Mock API Functions
// ============================================

/**
 * Simulates network delay for realistic UX
 */
const simulateDelay = (ms: number = 300): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Get OHLC candle data for a symbol
 */
export async function getMockOHLC(
  symbol: string,
  _timeframe: string,
  limit: number = 100
): Promise<OHLCCandle[]> {
  await simulateDelay(200);

  // Get base price from watchlist
  const watchlistItem = MOCK_WATCHLIST.find((w) => w.symbol === symbol);
  const basePrice = watchlistItem?.price ?? 100;

  // Use cached data or generate new
  const cacheKey = `${symbol}_${limit}`;
  if (!CANDLE_CACHE[cacheKey]) {
    CANDLE_CACHE[cacheKey] = generateCandles(basePrice * 0.95, limit, 0.015);
  }

  return CANDLE_CACHE[cacheKey];
}

/**
 * Get watchlist data
 */
export async function getMockWatchlist(): Promise<WatchlistItem[]> {
  await simulateDelay(150);
  
  // Add small random price changes to simulate live data
  return MOCK_WATCHLIST.map((item) => ({
    ...item,
    price: item.price * (1 + (Math.random() - 0.5) * 0.001),
    change24h: item.change24h + (Math.random() - 0.5) * 0.1,
  }));
}

/**
 * Get full SMC analysis for a symbol
 */
export async function getMockSMCAnalysis(
  symbol: string,
  timeframe: string
): Promise<SMCAnalysis> {
  await simulateDelay(400);

  const watchlistItem = MOCK_WATCHLIST.find((w) => w.symbol === symbol);
  const currentPrice = watchlistItem?.price ?? 68000;

  // Generate realistic bias
  const biasRandom = Math.random();
  const bias: MarketBias = {
    direction: biasRandom > 0.6 ? 'bullish' : biasRandom > 0.3 ? 'bearish' : 'neutral',
    strength: Math.floor(Math.random() * 40) + 60,
    reasoning: biasRandom > 0.6 
      ? 'Strong institutional buying pressure with higher highs forming'
      : biasRandom > 0.3 
        ? 'Distribution phase with lower highs, expecting continuation'
        : 'Consolidation phase, awaiting breakout confirmation',
  };

  // Market Structure
  const marketStructure: MarketStructure = {
    trend: bias.direction === 'bullish' ? 'uptrend' : bias.direction === 'bearish' ? 'downtrend' : 'ranging',
    lastHigherHigh: currentPrice * 1.02,
    lastHigherLow: currentPrice * 0.97,
    breakOfStructure: Math.random() > 0.7,
    changeOfCharacter: Math.random() > 0.8,
    description: bias.direction === 'bullish'
      ? 'Market in uptrend - monitoring for structure break'
      : bias.direction === 'bearish'
        ? 'Market in downtrend - watching for reversal signals'
        : 'Range-bound market - wait for directional breakout',
  };

  // Liquidity Zones
  const liquidityZones: LiquidityZone[] = [
    { type: 'buy-side', price: currentPrice * 1.005, touches: 4, strength: 'strong', distance: 0.5 },
    { type: 'buy-side', price: currentPrice * 1.012, touches: 2, strength: 'moderate', distance: 1.2 },
    { type: 'buy-side', price: currentPrice * 1.018, touches: 1, strength: 'weak', distance: 1.8 },
    { type: 'sell-side', price: currentPrice * 0.995, touches: 3, strength: 'strong', distance: -0.5 },
    { type: 'sell-side', price: currentPrice * 0.988, touches: 2, strength: 'moderate', distance: -1.2 },
    { type: 'sell-side', price: currentPrice * 0.982, touches: 1, strength: 'weak', distance: -1.8 },
  ];

  // Fair Value Gaps
  const fairValueGaps: FairValueGap[] = [
    { type: 'bullish', highPrice: currentPrice * 0.99, lowPrice: currentPrice * 0.985, midPrice: currentPrice * 0.9875, filled: false, fillPercentage: 35, age: '4h ago' },
    { type: 'bearish', highPrice: currentPrice * 1.015, lowPrice: currentPrice * 1.01, midPrice: currentPrice * 1.0125, filled: true, fillPercentage: 100, age: '8h ago' },
    { type: 'bullish', highPrice: currentPrice * 0.975, lowPrice: currentPrice * 0.968, midPrice: currentPrice * 0.9715, filled: false, fillPercentage: 0, age: '1d ago' },
  ];

  // Order Blocks
  const orderBlocks: OrderBlock[] = [
    { type: 'bullish', highPrice: currentPrice * 0.98, lowPrice: currentPrice * 0.975, origin: 'swing low', mitigated: false, strength: 'strong' },
    { type: 'bearish', highPrice: currentPrice * 1.025, lowPrice: currentPrice * 1.02, origin: 'swing high', mitigated: false, strength: 'moderate' },
    { type: 'bullish', highPrice: currentPrice * 0.96, lowPrice: currentPrice * 0.955, origin: 'demand zone', mitigated: true, strength: 'weak' },
  ];

  // Premium/Discount
  const equilibriumPrice = currentPrice * 0.995;
  const premiumDiscount: PremiumDiscount = {
    currentZone: currentPrice > equilibriumPrice * 1.01 ? 'premium' : currentPrice < equilibriumPrice * 0.99 ? 'discount' : 'equilibrium',
    equilibriumPrice,
    premiumThreshold: equilibriumPrice * 1.01,
    discountThreshold: equilibriumPrice * 0.99,
    percentageFromEQ: ((currentPrice - equilibriumPrice) / equilibriumPrice) * 100,
    recommendation: currentPrice > equilibriumPrice * 1.01 
      ? 'Price in premium zone - wait for pullback to equilibrium or discount'
      : currentPrice < equilibriumPrice * 0.99
        ? 'Price in discount zone - look for bullish confirmation for entries'
        : 'Price at equilibrium - monitor for directional move',
  };

  // Risk Model
  const riskModel: RiskModel = {
    entryPrice: currentPrice,
    stopLoss: bias.direction === 'bullish' ? currentPrice * 0.985 : currentPrice * 1.015,
    takeProfit: bias.direction === 'bullish' ? currentPrice * 1.025 : currentPrice * 0.975,
    riskRewardRatio: 2.5,
    riskPercentage: 1.5,
    potentialProfit: currentPrice * 0.025,
    potentialLoss: currentPrice * 0.015,
  };

  return {
    symbol,
    timeframe,
    timestamp: Date.now(),
    bias,
    marketStructure,
    liquidityZones,
    fairValueGaps,
    orderBlocks,
    premiumDiscount,
    riskModel,
    confidenceScore: Math.floor(Math.random() * 25) + 65,
  };
}

/**
 * Get current price for a symbol
 */
export async function getMockPrice(symbol: string): Promise<number> {
  await simulateDelay(50);
  const item = MOCK_WATCHLIST.find((w) => w.symbol === symbol);
  return item?.price ?? 0;
}
