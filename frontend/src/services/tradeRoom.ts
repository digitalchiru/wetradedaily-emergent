// Use REACT_APP_BACKEND_URL for compatibility with existing .env
const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL || '';

// Types for Trade Room
export interface OHLCCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketStructure {
  bias: 'Bullish' | 'Bearish' | 'Neutral';
  trend: string;
  bias_score: number;
  last_bos?: {
    type: string;
    level: number;
    broken: boolean;
  };
  last_choch?: {
    type: string;
    level: number;
    significance: string;
  };
  swing_highs: { price: number; index: number }[];
  swing_lows: { price: number; index: number }[];
  structure_note: string;
}

export interface LiquidityZone {
  type: 'buy_side' | 'sell_side';
  price: number;
  price_high: number;
  price_low: number;
  strength: 'strong' | 'medium' | 'weak';
  touches: number;
  status: 'untested' | 'tested' | 'swept';
  distance_percent: number;
}

export interface FairValueGap {
  type: 'bullish' | 'bearish';
  top: number;
  bottom: number;
  mid: number;
  size: number;
  size_percent: number;
  filled_percent: number;
  timestamp: string;
}

export interface OrderBlock {
  type: 'bullish' | 'bearish';
  high: number;
  low: number;
  strength: 'strong' | 'medium' | 'weak';
  impulse_strength: number;
  mitigated: boolean;
  timestamp: string;
}

export interface PremiumDiscount {
  swing_high: number;
  swing_low: number;
  equilibrium: number;
  current_price: number;
  current_zone: 'premium' | 'discount' | 'equilibrium';
  position_percent: number;
  ote_high: number;
  ote_low: number;
  fib_levels: Record<string, number>;
}

export interface SMCAnalysis {
  symbol: string;
  timeframe: string;
  market_structure: MarketStructure;
  liquidity_zones: LiquidityZone[];
  fair_value_gaps: FairValueGap[];
  order_blocks: OrderBlock[];
  premium_discount: PremiumDiscount;
  current_price: number;
  analysis_time: string;
}

export interface WatchlistItem {
  symbol: string;
  price: number;
  change: number;
  trend: 'Bullish' | 'Bearish' | 'Neutral';
  trendScore: number;
  volume?: number;
  high24h?: number;
  low24h?: number;
}

class TradeRoomService {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = `${BACKEND_URL}/api/v1/trade-room`;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, { headers });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.detail || error.message);
    }

    return response.json();
  }

  // OHLC Data
  async getOHLC(symbol: string, timeframe: string = '1H', limit: number = 200): Promise<{
    symbol: string;
    timeframe: string;
    candles: OHLCCandle[];
    count: number;
    source: string;
  }> {
    return this.request(`/ohlc/${symbol}?timeframe=${timeframe}&limit=${limit}`);
  }

  // Full SMC Analysis
  async getAnalysis(symbol: string, timeframe: string = '1H'): Promise<SMCAnalysis> {
    return this.request(`/analysis/${symbol}?timeframe=${timeframe}`);
  }

  // Individual SMC Components
  async getMarketStructure(symbol: string, timeframe: string = '1H') {
    return this.request<{ symbol: string; timeframe: string; market_structure: MarketStructure; current_price: number }>(
      `/structure/${symbol}?timeframe=${timeframe}`
    );
  }

  async getLiquidityZones(symbol: string, timeframe: string = '1H') {
    return this.request<{ symbol: string; timeframe: string; liquidity_zones: LiquidityZone[]; current_price: number }>(
      `/liquidity/${symbol}?timeframe=${timeframe}`
    );
  }

  async getFairValueGaps(symbol: string, timeframe: string = '1H') {
    return this.request<{ symbol: string; timeframe: string; fair_value_gaps: FairValueGap[]; current_price: number }>(
      `/fvg/${symbol}?timeframe=${timeframe}`
    );
  }

  async getOrderBlocks(symbol: string, timeframe: string = '1H') {
    return this.request<{ symbol: string; timeframe: string; order_blocks: OrderBlock[]; current_price: number }>(
      `/orderblocks/${symbol}?timeframe=${timeframe}`
    );
  }

  async getPremiumDiscount(symbol: string, timeframe: string = '1H') {
    return this.request<{ symbol: string; timeframe: string; premium_discount: PremiumDiscount; current_price: number }>(
      `/premium-discount/${symbol}?timeframe=${timeframe}`
    );
  }

  // Watchlist
  async getWatchlist(): Promise<{ watchlist: WatchlistItem[] }> {
    return this.request('/watchlist');
  }

  async addToWatchlist(symbol: string): Promise<{ message: string }> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}/watchlist/add?symbol=${symbol}`, {
      method: 'POST',
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to add to watchlist');
    }

    return response.json();
  }

  async removeFromWatchlist(symbol: string): Promise<{ message: string }> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}/watchlist/${symbol}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to remove from watchlist');
    }

    return response.json();
  }

  // Live Ticker
  async getTicker(): Promise<{
    tickers: Array<{
      symbol: string;
      price: number;
      change: number;
      high: number;
      low: number;
      volume: number;
    }>;
    timestamp: string;
    source: string;
  }> {
    return this.request('/ticker');
  }
}

export const tradeRoomService = new TradeRoomService();
export default tradeRoomService;
