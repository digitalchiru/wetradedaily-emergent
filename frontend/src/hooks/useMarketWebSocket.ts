/**
 * useMarketWebSocket Hook
 * Real-time market data via WebSocket
 */

import { useEffect, useRef, useState, useCallback } from 'react';

const WS_BASE = import.meta.env.REACT_APP_BACKEND_URL?.replace('https://', 'wss://').replace('http://', 'ws://') || '';

export interface Candle {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  interval: string;
  is_closed: boolean;
}

export interface Tick {
  symbol: string;
  price: number;
  timestamp: number;
  volume: number;
  change_24h: number;
  change_percent_24h: number;
}

export interface MarketAnalysis {
  trend: string;
  structure: {
    last_hh: number | null;
    last_hl: number | null;
    last_lh: number | null;
    last_ll: number | null;
    bos_detected: boolean;
    choch_detected: boolean;
  };
  premium_discount: {
    premium_zone: [number, number] | null;
    discount_zone: [number, number] | null;
  };
  fair_value_gaps: Array<{
    type: string;
    top: number;
    bottom: number;
    timestamp: number;
  }>;
  liquidity_zones: Array<{
    type: string;
    price: number;
    strength: number;
    swept: boolean;
  }>;
}

interface UseMarketWebSocketOptions {
  symbol: string;
  interval?: string;
  onCandle?: (candle: Candle) => void;
  onTick?: (tick: Tick) => void;
  onAnalysis?: (analysis: MarketAnalysis) => void;
  onHistory?: (candles: Candle[]) => void;
  autoConnect?: boolean;
}

interface UseMarketWebSocketReturn {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  currentPrice: number | null;
  currentCandle: Candle | null;
  analysis: MarketAnalysis | null;
  connect: () => void;
  disconnect: () => void;
  subscribe: (symbol: string, interval?: string) => void;
  unsubscribe: (symbol: string) => void;
}

export function useMarketWebSocket(options: UseMarketWebSocketOptions): UseMarketWebSocketReturn {
  const {
    symbol,
    interval = '1m',
    onCandle,
    onTick,
    onAnalysis,
    onHistory,
    autoConnect = true,
  } = options;

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [currentCandle, setCurrentCandle] = useState<Candle | null>(null);
  const [analysis, setAnalysis] = useState<MarketAnalysis | null>(null);

  const clientId = useRef(`client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const wsUrl = `${WS_BASE}/api/v1/ws/market/${clientId.current}`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setError(null);

        // Subscribe to symbol
        if (symbol) {
          wsRef.current?.send(JSON.stringify({
            action: 'subscribe',
            symbol: symbol,
            interval: interval,
          }));
        }

        // Start ping interval
        pingIntervalRef.current = setInterval(() => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ action: 'ping' }));
          }
        }, 30000);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          switch (message.type) {
            case 'candle':
              const candle = message.data as Candle;
              setCurrentCandle(candle);
              setCurrentPrice(candle.close);
              onCandle?.(candle);
              
              if (message.analysis) {
                setAnalysis(message.analysis);
                onAnalysis?.(message.analysis);
              }
              break;

            case 'tick':
              const tick = message.data as Tick;
              setCurrentPrice(tick.price);
              onTick?.(tick);
              break;

            case 'history':
              setIsLoading(false);
              onHistory?.(message.data);
              break;

            case 'analysis':
              setAnalysis(message.data);
              onAnalysis?.(message.data);
              break;

            case 'subscribed':
              console.log(`Subscribed to ${message.symbol} ${message.interval}`);
              setIsLoading(false);
              break;

            case 'pong':
              // Connection alive
              break;

            default:
              console.log('Unknown message type:', message.type);
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      wsRef.current.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('Connection error');
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setIsConnected(false);

        // Clear ping interval
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
        }

        // Reconnect after delay (unless intentional close)
        if (event.code !== 1000) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('Attempting to reconnect...');
            connect();
          }, 5000);
        }
      };
    } catch (err) {
      console.error('Failed to create WebSocket:', err);
      setError('Failed to connect');
    }
  }, [symbol, interval, onCandle, onTick, onAnalysis, onHistory]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const subscribe = useCallback((newSymbol: string, newInterval: string = '1m') => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        action: 'subscribe',
        symbol: newSymbol,
        interval: newInterval,
      }));
    }
  }, []);

  const unsubscribe = useCallback((symbolToUnsubscribe: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        action: 'unsubscribe',
        symbol: symbolToUnsubscribe,
      }));
    }
  }, []);

  // Auto connect on mount
  useEffect(() => {
    if (autoConnect && symbol) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, symbol, connect, disconnect]);

  // Subscribe to new symbol when it changes
  useEffect(() => {
    if (isConnected && symbol) {
      subscribe(symbol, interval);
    }
  }, [symbol, interval, isConnected, subscribe]);

  return {
    isConnected,
    isLoading,
    error,
    currentPrice,
    currentCandle,
    analysis,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
  };
}

export default useMarketWebSocket;
