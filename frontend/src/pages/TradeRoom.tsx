import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Maximize2, RefreshCw } from 'lucide-react';
import { DynamicWatchlist } from '@/components/trade-room/DynamicWatchlist';
import { LightweightChart } from '@/components/trade-room/LightweightChart';
import {
  MarketStructurePanel,
  LiquidityZonesPanel,
  FairValueGapsPanel,
  OrderBlocksPanel,
  PremiumDiscountPanel,
} from '@/components/trade-room/panels';
import { tradeRoomService } from '@/services/tradeRoom';
import { useAnalytics } from '@/hooks/useAnalytics';

const TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', '1D'];

const TradeRoom = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1H');
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const { trackPageView, trackFeatureUse } = useAnalytics();

  useEffect(() => {
    trackPageView('trade_room');
  }, [trackPageView]);

  const handleSymbolChange = (symbol: string) => {
    setSelectedSymbol(symbol);
    setRefreshKey(prev => prev + 1);
    trackFeatureUse('symbol_change', { symbol });
  };

  const handleTimeframeChange = (tf: string) => {
    setSelectedTimeframe(tf);
    setRefreshKey(prev => prev + 1);
    trackFeatureUse('timeframe_change', { timeframe: tf });
  };

  const handlePriceUpdate = (price: number) => {
    setCurrentPrice(price);
  };

  const handleRefreshAll = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="h-12 border-b border-border/50 flex items-center justify-between px-4 bg-card/50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">W</span>
            </div>
            <span className="font-bold text-lg hidden sm:block">WeTradeDaily</span>
          </div>
          
          <div className="h-6 w-px bg-border hidden sm:block" />
          
          <div className="flex items-center gap-2">
            <span className="font-semibold">{selectedSymbol}</span>
            {currentPrice > 0 && (
              <span className="text-sm text-muted-foreground font-mono">
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefreshAll}
            className="p-2 hover:bg-background/50 rounded-md transition-colors"
            title="Refresh All"
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="p-2 hover:bg-background/50 rounded-md transition-colors">
            <Settings className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Watchlist */}
        <div className="w-56 shrink-0 hidden lg:block">
          <DynamicWatchlist
            selectedSymbol={selectedSymbol}
            onSelectSymbol={handleSymbolChange}
          />
        </div>

        {/* Center - Chart */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Timeframe Selector */}
          <div className="h-10 border-b border-border/50 flex items-center justify-between px-3 bg-card/30">
            <div className="flex items-center gap-1">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  onClick={() => handleTimeframeChange(tf)}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    selectedTimeframe === tf
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground">
                {selectedSymbol} • {selectedTimeframe}
              </span>
              <button className="p-1 hover:bg-background/50 rounded">
                <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Chart Area */}
          <div className="flex-1 p-2">
            <div className="w-full h-full rounded-lg border border-border/50 overflow-hidden bg-[#0B0F19]">
              <LightweightChart
                key={`${selectedSymbol}-${selectedTimeframe}-${refreshKey}`}
                symbol={selectedSymbol}
                timeframe={selectedTimeframe}
                onPriceUpdate={handlePriceUpdate}
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar - SMC Analysis Panels */}
        <div className="w-80 shrink-0 border-l border-border/50 bg-card/30 overflow-y-auto hidden md:block">
          <div className="p-3 border-b border-border/50">
            <h3 className="font-semibold text-sm">SMC Analysis</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {selectedSymbol} • {selectedTimeframe}
            </p>
          </div>

          <div className="p-3 space-y-3">
            <MarketStructurePanel
              key={`structure-${refreshKey}`}
              symbol={selectedSymbol}
              timeframe={selectedTimeframe}
            />
            
            <LiquidityZonesPanel
              key={`liquidity-${refreshKey}`}
              symbol={selectedSymbol}
              timeframe={selectedTimeframe}
            />
            
            <FairValueGapsPanel
              key={`fvg-${refreshKey}`}
              symbol={selectedSymbol}
              timeframe={selectedTimeframe}
            />
            
            <OrderBlocksPanel
              key={`orderblocks-${refreshKey}`}
              symbol={selectedSymbol}
              timeframe={selectedTimeframe}
            />
            
            <PremiumDiscountPanel
              key={`premium-${refreshKey}`}
              symbol={selectedSymbol}
              timeframe={selectedTimeframe}
            />
          </div>

          {/* Risk Disclaimer */}
          <div className="p-3 border-t border-border/50 mt-auto">
            <p className="text-[9px] text-muted-foreground/60">
              ⚠️ Trading involves risk. Past performance is not indicative of future results. 
              This is not financial advice.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Symbol Selector (shown on small screens) */}
      <div className="lg:hidden border-t border-border/50 p-2 bg-card/50">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'XRPUSDT', 'BNBUSDT'].map((symbol) => (
            <button
              key={symbol}
              onClick={() => handleSymbolChange(symbol)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                selectedSymbol === symbol
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background/50 text-muted-foreground'
              }`}
            >
              {symbol}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TradeRoom;
