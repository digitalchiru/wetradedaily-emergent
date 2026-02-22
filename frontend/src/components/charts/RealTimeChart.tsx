/**
 * Real-Time Candlestick Chart Component
 * Uses TradingView Lightweight Charts with WebSocket data
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time } from 'lightweight-charts';
import { useMarketWebSocket, Candle, MarketAnalysis } from '@/hooks/useMarketWebSocket';
import { Loader2 } from 'lucide-react';

interface RealTimeChartProps {
  symbol: string;
  interval?: string;
  height?: number;
  showVolume?: boolean;
  onAnalysisUpdate?: (analysis: MarketAnalysis) => void;
  className?: string;
}

const INTERVAL_OPTIONS = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' },
  { value: '1w', label: '1W' },
];

export function RealTimeChart({
  symbol,
  interval: initialInterval = '1h',
  height = 400,
  showVolume = true,
  onAnalysisUpdate,
  className = '',
}: RealTimeChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  
  const [selectedInterval, setSelectedInterval] = useState(initialInterval);
  const [candleData, setCandleData] = useState<CandlestickData<Time>[]>([]);

  // WebSocket connection
  const {
    isConnected,
    isLoading,
    error,
    currentPrice,
    analysis,
  } = useMarketWebSocket({
    symbol,
    interval: selectedInterval,
    onCandle: (candle) => {
      updateCandle(candle);
    },
    onHistory: (candles) => {
      const formatted = candles.map(c => ({
        time: c.timestamp as Time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }));
      setCandleData(formatted);
      candleSeriesRef.current?.setData(formatted);
      
      if (showVolume && volumeSeriesRef.current) {
        const volumeData = candles.map(c => ({
          time: c.timestamp as Time,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(0, 200, 83, 0.3)' : 'rgba(255, 82, 82, 0.3)',
        }));
        volumeSeriesRef.current.setData(volumeData);
      }
    },
    onAnalysis: onAnalysisUpdate,
  });

  // Update candle data
  const updateCandle = useCallback((candle: Candle) => {
    if (!candleSeriesRef.current) return;

    const candleUpdate: CandlestickData<Time> = {
      time: candle.timestamp as Time,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
    };

    candleSeriesRef.current.update(candleUpdate);

    if (showVolume && volumeSeriesRef.current) {
      volumeSeriesRef.current.update({
        time: candle.timestamp as Time,
        value: candle.volume,
        color: candle.close >= candle.open ? 'rgba(0, 200, 83, 0.3)' : 'rgba(255, 82, 82, 0.3)',
      });
    }
  }, [showVolume]);

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart
    chartRef.current = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height,
      layout: {
        background: { color: '#0a0a0a' },
        textColor: '#a0a0a0',
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: 'rgba(0, 200, 83, 0.5)',
          width: 1,
          style: 2,
        },
        horzLine: {
          color: 'rgba(0, 200, 83, 0.5)',
          width: 1,
          style: 2,
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        scaleMargins: {
          top: 0.1,
          bottom: showVolume ? 0.2 : 0.1,
        },
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    // Add candlestick series
    candleSeriesRef.current = chartRef.current.addCandlestickSeries({
      upColor: '#00c853',
      downColor: '#ff5252',
      borderUpColor: '#00c853',
      borderDownColor: '#ff5252',
      wickUpColor: '#00c853',
      wickDownColor: '#ff5252',
    });

    // Add volume series
    if (showVolume) {
      volumeSeriesRef.current = chartRef.current.addHistogramSeries({
        priceFormat: { type: 'volume' },
        priceScaleId: '',
      });
      
      volumeSeriesRef.current.priceScale().applyOptions({
        scaleMargins: {
          top: 0.85,
          bottom: 0,
        },
      });
    }

    // Handle resize
    const handleResize = () => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [height, showVolume]);

  // Update chart data when candleData changes
  useEffect(() => {
    if (candleData.length > 0 && candleSeriesRef.current) {
      candleSeriesRef.current.setData(candleData);
      chartRef.current?.timeScale().fitContent();
    }
  }, [candleData]);

  return (
    <div className={`relative ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">
            {symbol} • {selectedInterval.toUpperCase()}
            {currentPrice && (
              <span className="ml-2 text-primary font-mono">
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            )}
          </span>
          
          {/* Connection status */}
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-xs text-muted-foreground">
              {isConnected ? 'Live' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* Interval selector */}
        <div className="flex items-center gap-1 bg-muted/30 rounded-lg p-1">
          {INTERVAL_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelectedInterval(opt.value)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                selectedInterval === opt.value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container */}
      <div className="relative rounded-lg overflow-hidden border border-border/30">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Loading chart data...</span>
            </div>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}
        
        <div ref={chartContainerRef} style={{ height: `${height}px` }} />
      </div>

      {/* Analysis overlay */}
      {analysis && (
        <div className="absolute top-12 right-4 bg-card/90 backdrop-blur-sm border border-border/50 rounded-lg p-3 text-xs">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
              analysis.trend === 'uptrend' 
                ? 'bg-green-500/20 text-green-400' 
                : analysis.trend === 'downtrend'
                ? 'bg-red-500/20 text-red-400'
                : 'bg-yellow-500/20 text-yellow-400'
            }`}>
              {analysis.trend.toUpperCase()}
            </span>
            {analysis.structure.bos_detected && (
              <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px]">
                BOS
              </span>
            )}
            {analysis.structure.choch_detected && (
              <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-[10px]">
                CHoCH
              </span>
            )}
          </div>
          
          <div className="space-y-1 text-muted-foreground">
            {analysis.fair_value_gaps.length > 0 && (
              <p>{analysis.fair_value_gaps.length} FVG{analysis.fair_value_gaps.length > 1 ? 's' : ''}</p>
            )}
            {analysis.liquidity_zones.length > 0 && (
              <p>{analysis.liquidity_zones.length} Liquidity Zone{analysis.liquidity_zones.length > 1 ? 's' : ''}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RealTimeChart;
