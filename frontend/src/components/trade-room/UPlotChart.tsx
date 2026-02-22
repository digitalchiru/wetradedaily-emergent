import { useEffect, useRef, useState, useCallback } from 'react';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import { tradeRoomService, OHLCCandle } from '@/services/tradeRoom';

interface UPlotChartProps {
  symbol: string;
  timeframe: string;
  onPriceUpdate?: (price: number) => void;
}

// Custom candlestick drawing plugin for uPlot
function candlestickPlugin(opts: { gap?: number; bearishColor?: string; bullishColor?: string } = {}) {
  const gap = opts.gap ?? 2;
  const bearishColor = opts.bearishColor ?? '#ef4444';
  const bullishColor = opts.bullishColor ?? '#22c55e';

  function drawCandles(u: uPlot) {
    const ctx = u.ctx;
    const { data } = u;
    
    // data[0] = timestamps
    // data[1] = open, data[2] = high, data[3] = low, data[4] = close
    if (!data || data.length < 5) return;
    
    const timestamps = data[0] as number[];
    const opens = data[1] as number[];
    const highs = data[2] as number[];
    const lows = data[3] as number[];
    const closes = data[4] as number[];
    
    const bodyWidth = Math.max(4, Math.floor((u.bbox.width / timestamps.length) - gap));
    const wickWidth = 1;

    ctx.save();

    for (let i = 0; i < timestamps.length; i++) {
      const timestamp = timestamps[i];
      const open = opens[i];
      const high = highs[i];
      const low = lows[i];
      const close = closes[i];

      if (open == null || high == null || low == null || close == null) continue;

      const x = Math.round(u.valToPos(timestamp, 'x', true));
      const openY = Math.round(u.valToPos(open, 'y', true));
      const highY = Math.round(u.valToPos(high, 'y', true));
      const lowY = Math.round(u.valToPos(low, 'y', true));
      const closeY = Math.round(u.valToPos(close, 'y', true));

      const isBullish = close >= open;
      const color = isBullish ? bullishColor : bearishColor;

      // Draw wick (high-low line)
      ctx.strokeStyle = color;
      ctx.lineWidth = wickWidth;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body
      const bodyTop = Math.min(openY, closeY);
      const bodyBottom = Math.max(openY, closeY);
      const bodyHeight = Math.max(1, bodyBottom - bodyTop);

      ctx.fillStyle = color;
      ctx.fillRect(
        x - bodyWidth / 2,
        bodyTop,
        bodyWidth,
        bodyHeight
      );

      // Draw body border for hollow candles (optional)
      ctx.strokeStyle = color;
      ctx.strokeRect(
        x - bodyWidth / 2,
        bodyTop,
        bodyWidth,
        bodyHeight
      );
    }

    ctx.restore();
  }

  return {
    hooks: {
      draw: [drawCandles],
    },
  };
}

// Volume bars plugin
function volumePlugin(opts: { bearishColor?: string; bullishColor?: string } = {}) {
  const bearishColor = opts.bearishColor ?? 'rgba(239, 68, 68, 0.5)';
  const bullishColor = opts.bullishColor ?? 'rgba(34, 197, 94, 0.5)';

  function drawVolume(u: uPlot) {
    const ctx = u.ctx;
    const { data } = u;
    
    if (!data || data.length < 6) return;
    
    const timestamps = data[0] as number[];
    const opens = data[1] as number[];
    const closes = data[4] as number[];
    const volumes = data[5] as number[];
    
    if (!volumes) return;

    const maxVolume = Math.max(...volumes.filter(v => v != null));
    const volumeHeight = u.bbox.height * 0.15; // 15% of chart height
    const volumeBottom = u.bbox.top + u.bbox.height;
    const gap = 2;
    const barWidth = Math.max(2, Math.floor((u.bbox.width / timestamps.length) - gap));

    ctx.save();

    for (let i = 0; i < timestamps.length; i++) {
      const timestamp = timestamps[i];
      const open = opens[i];
      const close = closes[i];
      const volume = volumes[i];

      if (volume == null || open == null || close == null) continue;

      const x = Math.round(u.valToPos(timestamp, 'x', true));
      const volHeight = (volume / maxVolume) * volumeHeight;
      const isBullish = close >= open;

      ctx.fillStyle = isBullish ? bullishColor : bearishColor;
      ctx.fillRect(
        x - barWidth / 2,
        volumeBottom - volHeight,
        barWidth,
        volHeight
      );
    }

    ctx.restore();
  }

  return {
    hooks: {
      draw: [drawVolume],
    },
  };
}

export function UPlotChart({ symbol, timeframe, onPriceUpdate }: UPlotChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<uPlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      if (chartContainerRef.current) {
        const rect = chartContainerRef.current.getBoundingClientRect();
        setDimensions({
          width: Math.floor(rect.width) || 800,
          height: Math.floor(rect.height) || 500,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    // Use ResizeObserver for more accurate size tracking
    const resizeObserver = new ResizeObserver(updateDimensions);
    if (chartContainerRef.current) {
      resizeObserver.observe(chartContainerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateDimensions);
      resizeObserver.disconnect();
    };
  }, []);

  // Fetch data and initialize chart
  const fetchAndRenderChart = useCallback(async () => {
    if (!chartContainerRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const response = await tradeRoomService.getOHLC(symbol, timeframe, 200);
      const candles: OHLCCandle[] = response.candles;

      if (!candles || candles.length === 0) {
        setError('No data available for this symbol');
        setLoading(false);
        return;
      }

      // Destroy previous chart instance
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }

      // Prepare data arrays for uPlot
      // uPlot expects: [timestamps[], open[], high[], low[], close[], volume[]]
      const timestamps: number[] = [];
      const opens: number[] = [];
      const highs: number[] = [];
      const lows: number[] = [];
      const closes: number[] = [];
      const volumes: number[] = [];

      candles.forEach((candle) => {
        timestamps.push(candle.time);
        opens.push(candle.open);
        highs.push(candle.high);
        lows.push(candle.low);
        closes.push(candle.close);
        volumes.push(candle.volume);
      });

      const data: uPlot.AlignedData = [timestamps, opens, highs, lows, closes, volumes];

      // Calculate price range for proper scaling
      const minPrice = Math.min(...lows) * 0.999;
      const maxPrice = Math.max(...highs) * 1.001;

      // Chart options
      const opts: uPlot.Options = {
        width: dimensions.width,
        height: dimensions.height,
        plugins: [
          candlestickPlugin({
            bullishColor: '#22c55e',
            bearishColor: '#ef4444',
            gap: 2,
          }),
          volumePlugin({
            bullishColor: 'rgba(34, 197, 94, 0.4)',
            bearishColor: 'rgba(239, 68, 68, 0.4)',
          }),
        ],
        cursor: {
          x: true,
          y: true,
          points: {
            show: false,
          },
          drag: {
            x: true,
            y: true,
            setScale: true,
          },
        },
        scales: {
          x: {
            time: true,
          },
          y: {
            auto: false,
            range: [minPrice, maxPrice],
          },
        },
        axes: [
          {
            // X-axis (time)
            stroke: '#6b7280',
            grid: {
              stroke: 'rgba(75, 85, 99, 0.3)',
              width: 1,
            },
            ticks: {
              stroke: '#6b7280',
              width: 1,
            },
            values: (u, vals) => vals.map((v) => {
              const date = new Date(v * 1000);
              return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
            }),
          },
          {
            // Y-axis (price)
            stroke: '#6b7280',
            grid: {
              stroke: 'rgba(75, 85, 99, 0.3)',
              width: 1,
            },
            ticks: {
              stroke: '#6b7280',
              width: 1,
            },
            values: (u, vals) => vals.map((v) => {
              if (v >= 1000) {
                return `$${(v / 1000).toFixed(1)}K`;
              }
              return `$${v.toFixed(2)}`;
            }),
            size: 70,
          },
        ],
        series: [
          {}, // x-axis (timestamps)
          { show: false }, // open - hidden, used by plugin
          { show: false }, // high - hidden, used by plugin
          { show: false }, // low - hidden, used by plugin  
          { show: false }, // close - hidden, used by plugin
          { show: false }, // volume - hidden, used by plugin
        ],
      };

      // Create chart
      const chart = new uPlot(opts, data, chartContainerRef.current);
      chartRef.current = chart;

      // Update current price
      if (candles.length > 0 && onPriceUpdate) {
        onPriceUpdate(candles[candles.length - 1].close);
      }

      setLoading(false);
    } catch (err: any) {
      console.error('Failed to fetch chart data:', err);
      setError(err.message || 'Failed to load chart data');
      setLoading(false);
    }
  }, [symbol, timeframe, dimensions, onPriceUpdate]);

  // Initial fetch and periodic refresh
  useEffect(() => {
    fetchAndRenderChart();

    // Refresh every 30 seconds
    const interval = setInterval(fetchAndRenderChart, 30000);

    return () => {
      clearInterval(interval);
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [fetchAndRenderChart]);

  // Update chart size when dimensions change
  useEffect(() => {
    if (chartRef.current && dimensions.width > 0 && dimensions.height > 0) {
      chartRef.current.setSize({
        width: dimensions.width,
        height: dimensions.height,
      });
    }
  }, [dimensions]);

  return (
    <div 
      className="relative w-full h-full" 
      style={{ minHeight: '400px', background: '#0B0F19' }}
      data-testid="uplot-chart-container"
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F19]/90 z-10">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-muted-foreground">Loading {symbol} chart...</span>
          </div>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F19]/90 z-10">
          <div className="text-center p-4">
            <p className="text-red-400 text-sm font-medium">{error}</p>
            <button
              onClick={fetchAndRenderChart}
              className="mt-3 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-md text-sm transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      
      <div 
        ref={chartContainerRef} 
        className="w-full h-full uplot-chart"
        style={{ minHeight: '400px' }}
      />
      
      {/* Custom styles for uPlot dark theme */}
      <style>{`
        .uplot-chart .u-wrap {
          background: #0B0F19 !important;
        }
        .uplot-chart .u-legend {
          display: none;
        }
        .uplot-chart .u-cursor-x,
        .uplot-chart .u-cursor-y {
          border-color: rgba(34, 197, 94, 0.5) !important;
        }
        .uplot-chart .u-select {
          background: rgba(34, 197, 94, 0.1) !important;
        }
      `}</style>
    </div>
  );
}

export default UPlotChart;
