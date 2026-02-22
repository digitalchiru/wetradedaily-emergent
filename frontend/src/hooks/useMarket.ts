import { useEffect, useState, useCallback } from 'react';
import { apiService } from '@/services/api';
import type { TickerData } from '@/types';

export function useMarketTicker(refreshInterval: number = 5000) {
  const [tickers, setTickers] = useState<TickerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTickers = useCallback(async () => {
    try {
      const data = await apiService.getTicker() as { tickers: TickerData[] };
      setTickers(data.tickers);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickers();
    
    const interval = setInterval(fetchTickers, refreshInterval);
    
    return () => clearInterval(interval);
  }, [fetchTickers, refreshInterval]);

  return { tickers, loading, error, refresh: fetchTickers };
}

export function useMarketStructure(symbol: string, timeframe: string = '1H') {
  const [structure, setStructure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStructure = useCallback(async () => {
    if (!symbol) return;
    
    setLoading(true);
    try {
      const data = await apiService.getMarketStructure(symbol, timeframe);
      setStructure(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [symbol, timeframe]);

  useEffect(() => {
    fetchStructure();
  }, [fetchStructure]);

  return { structure, loading, error, refresh: fetchStructure };
}

export function useSMCAnalysis(symbol: string, timeframe: string = '1H') {
  const [data, setData] = useState<{
    liquidity: any;
    fvg: any;
    orderBlocks: any;
    premiumDiscount: any;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!symbol) return;
    
    setLoading(true);
    try {
      const [liquidity, fvg, orderBlocks, premiumDiscount] = await Promise.all([
        apiService.getLiquidityZones(symbol, timeframe),
        apiService.getFairValueGaps(symbol, timeframe),
        apiService.getOrderBlocks(symbol, timeframe),
        apiService.getPremiumDiscount(symbol, timeframe),
      ]);
      
      setData({ liquidity, fvg, orderBlocks, premiumDiscount });
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [symbol, timeframe]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { data, loading, error, refresh: fetchAll };
}
