import { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time, CandlestickSeries, HistogramSeries } from 'lightweight-charts';
import { tradeRoomService, OHLCCandle } from '@/services/tradeRoom';

interface LightweightChartProps {
  symbol: string;
  timeframe: string;
  onPriceUpdate?: (price: number) => void;
}

export function LightweightChart({ symbol, timeframe, onPriceUpdate }: LightweightChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Get initial dimensions
    const container = chartContainerRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 400;

    const chart = createChart(container, {
      width,
      height,
      layout: {
        background: { color: '#0B0F19' },
        textColor: '#9CA3AF',
      },
      grid: {
        vertLines: { color: 'rgba(42, 46, 57, 0.5)' },
        horzLines: { color: 'rgba(42, 46, 57, 0.5)' },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: '#22c55e',
          width: 1,
          style: 2,
          labelBackgroundColor: '#22c55e',
        },
        horzLine: {
          color: '#22c55e',
          width: 1,
          style: 2,
          labelBackgroundColor: '#22c55e',
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(42, 46, 57, 0.8)',
        scaleMargins: {
          top: 0.1,
          bottom: 0.2,
        },
      },
      timeScale: {
        borderColor: 'rgba(42, 46, 57, 0.8)',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    // Candlestick series - using v5 addSeries API with CandlestickSeries
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderUpColor: '#22c55e',
      borderDownColor: '#ef4444',
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    });

    // Volume series - using v5 addSeries API with HistogramSeries
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: '#26a69a',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.85,
        bottom: 0,
      },
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  // Fetch and update data when symbol or timeframe changes
  useEffect(() => {
    // Don't fetch until chart is initialized
    if (!chartRef.current) {
      console.log('Chart not initialized yet');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        console.log('Fetching OHLC data for:', symbol, timeframe);
        const response = await tradeRoomService.getOHLC(symbol, timeframe, 300);
        const candles = response.candles;
        console.log('Received candles:', candles?.length || 0);

        if (!candles || candles.length === 0) {
          setError('No data available');
          return;
        }

        // Format for Lightweight Charts
        const candleData: CandlestickData<Time>[] = candles.map((c: OHLCCandle) => ({
          time: c.time as Time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }));

        const volumeData = candles.map((c: OHLCCandle) => ({
          time: c.time as Time,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(34, 197, 94, 0.5)' : 'rgba(239, 68, 68, 0.5)',
        }));

        console.log('Setting candle data, first item:', candleData[0]);
        
        // Use refs to set data
        if (candleSeriesRef.current) {
          candleSeriesRef.current.setData(candleData);
          console.log('Candle data set successfully');
        } else {
          console.log('candleSeriesRef is null!');
        }
        if (volumeSeriesRef.current) {
          volumeSeriesRef.current.setData(volumeData);
        }

        // Fit content
        chartRef.current?.timeScale().fitContent();

        // Update current price
        if (candles.length > 0 && onPriceUpdate) {
          onPriceUpdate(candles[candles.length - 1].close);
        }
      } catch (err: any) {
        console.error('Failed to fetch chart data:', err);
        setError(err.message || 'Failed to load chart data');
      } finally {
        setLoading(false);
      }
    };

    // Small delay to ensure chart is fully initialized
    const timeoutId = setTimeout(fetchData, 100);

    // Refresh data periodically
    const interval = setInterval(fetchData, 30000); // Every 30 seconds

    return () => {
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, [symbol, timeframe, onPriceUpdate]);

  return (
    <div className="relative w-full h-full min-h-[400px]" style={{ minHeight: '400px' }}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-muted-foreground">Loading chart...</span>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <div className="text-center">
            <p className="text-red-500 text-sm">{error}</p>
            <p className="text-muted-foreground text-xs mt-1">Failed to load chart data</p>
          </div>
        </div>
      )}
      <div ref={chartContainerRef} className="absolute inset-0" />
    </div>
  );
}

export default LightweightChart;
