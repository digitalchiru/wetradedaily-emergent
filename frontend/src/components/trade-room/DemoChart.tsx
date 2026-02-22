/**
 * Demo Candlestick Chart Component
 * Uses mock data and renders using Canvas
 * Optimized for mobile with touch support
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { getMockOHLC } from '@/services/mockData';
import type { OHLCCandle } from '@/types/tradeRoom';

interface DemoChartProps {
  symbol: string;
  timeframe: string;
  onPriceUpdate?: (price: number) => void;
}

export function DemoChart({ symbol, timeframe, onPriceUpdate }: DemoChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [candles, setCandles] = useState<OHLCCandle[]>([]);
  const [loading, setLoading] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  // Store callback in ref to avoid dependency issues
  const onPriceUpdateRef = useRef(onPriceUpdate);
  onPriceUpdateRef.current = onPriceUpdate;

  // Fetch mock data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMockOHLC(symbol, timeframe, 100);
      setCandles(data);
      
      if (data.length > 0 && onPriceUpdateRef.current) {
        onPriceUpdateRef.current(data[data.length - 1].close);
      }
    } catch (error) {
      console.error('Failed to fetch chart data:', error);
    } finally {
      setLoading(false);
    }
  }, [symbol, timeframe]);

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: Math.floor(rect.width),
          height: Math.floor(rect.height),
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    const observer = new ResizeObserver(updateDimensions);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateDimensions);
      observer.disconnect();
    };
  }, []);

  // Draw chart
  useEffect(() => {
    if (!canvasRef.current || candles.length === 0 || dimensions.width === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions with device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;
    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    // Calculate price range
    const prices = candles.flatMap((c) => [c.high, c.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    const padding = priceRange * 0.1;

    // Chart dimensions
    const chartPadding = { top: 20, right: 60, bottom: 30, left: 10 };
    const chartWidth = dimensions.width - chartPadding.left - chartPadding.right;
    const chartHeight = dimensions.height - chartPadding.top - chartPadding.bottom;

    // Calculate candle dimensions
    const candleWidth = Math.max(3, Math.floor((chartWidth / candles.length) * 0.8));
    const gap = Math.max(1, Math.floor((chartWidth / candles.length) * 0.2));

    // Helper functions
    const priceToY = (price: number) => {
      return chartPadding.top + chartHeight - ((price - minPrice + padding) / (priceRange + padding * 2)) * chartHeight;
    };

    // Draw grid lines
    ctx.strokeStyle = 'rgba(75, 85, 99, 0.3)';
    ctx.lineWidth = 1;
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = chartPadding.top + (chartHeight / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(chartPadding.left, y);
      ctx.lineTo(dimensions.width - chartPadding.right, y);
      ctx.stroke();

      // Price labels
      const price = maxPrice + padding - ((priceRange + padding * 2) / gridLines) * i;
      ctx.fillStyle = '#6B7280';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        price >= 1000 ? `$${(price / 1000).toFixed(1)}K` : `$${price.toFixed(2)}`,
        dimensions.width - chartPadding.right + 5,
        y + 4
      );
    }

    // Draw candles
    candles.forEach((candle, i) => {
      const x = chartPadding.left + i * (candleWidth + gap) + candleWidth / 2;
      const openY = priceToY(candle.open);
      const closeY = priceToY(candle.close);
      const highY = priceToY(candle.high);
      const lowY = priceToY(candle.low);

      const isBullish = candle.close >= candle.open;
      const color = isBullish ? '#22c55e' : '#ef4444';

      // Draw wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY) || 1;
      
      ctx.fillStyle = color;
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
    });

    // Draw volume bars (bottom 15%)
    const volumeHeight = chartHeight * 0.15;
    const maxVolume = Math.max(...candles.map((c) => c.volume));
    
    candles.forEach((candle, i) => {
      const x = chartPadding.left + i * (candleWidth + gap);
      const volHeight = (candle.volume / maxVolume) * volumeHeight;
      const y = dimensions.height - chartPadding.bottom - volHeight;
      
      const isBullish = candle.close >= candle.open;
      ctx.fillStyle = isBullish ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)';
      ctx.fillRect(x, y, candleWidth, volHeight);
    });

    // Draw current price line
    if (candles.length > 0) {
      const lastCandle = candles[candles.length - 1];
      const currentY = priceToY(lastCandle.close);
      
      ctx.strokeStyle = '#22c55e';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(chartPadding.left, currentY);
      ctx.lineTo(dimensions.width - chartPadding.right, currentY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Price tag
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(dimensions.width - chartPadding.right, currentY - 8, 55, 16);
      ctx.fillStyle = '#000';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        `$${lastCandle.close.toFixed(2)}`,
        dimensions.width - chartPadding.right + 4,
        currentY + 3
      );
    }

  }, [candles, dimensions]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full min-h-[200px] bg-[#0B0F19]"
      data-testid="demo-chart"
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F19]/80 z-10">
          <div className="flex items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Loading {symbol}...</span>
          </div>
        </div>
      )}
      
      <canvas 
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      />

      {/* Chart info overlay */}
      <div className="absolute top-2 left-2 text-xs text-muted-foreground">
        <span className="px-2 py-1 bg-background/60 rounded backdrop-blur-sm">
          {symbol} • {timeframe} • DEMO
        </span>
      </div>
    </div>
  );
}

export default DemoChart;
