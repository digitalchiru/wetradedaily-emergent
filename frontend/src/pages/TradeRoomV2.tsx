/**
 * Trade Room Page
 * Main trading interface with mobile-first responsive design
 * 
 * Layout:
 * - Mobile: Stacked layout with collapsible sections
 * - Tablet: 2-column layout
 * - Desktop: 3-panel layout (Watchlist | Chart | Analysis)
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Settings, Maximize2, Menu, X, BarChart3 } from 'lucide-react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Components
import { MobileWatchlist } from '@/components/trade-room/MobileWatchlist';
import { DemoChart } from '@/components/trade-room/DemoChart';
import { TimeframeSelector } from '@/components/trade-room/TimeframeSelector';
import { BiasIndicator } from '@/components/trade-room/BiasIndicator';
import { ConfidenceScore } from '@/components/trade-room/ConfidenceScore';
import {
  MarketStructurePanel,
  LiquidityZonesPanel,
  FairValueGapsPanel,
  OrderBlocksPanel,
  PremiumDiscountPanel,
  RiskModelPanel,
} from '@/components/trade-room/SMCPanels';

// Services & Types
import { getMockWatchlist, getMockSMCAnalysis } from '@/services/mockData';
import type { WatchlistItem, SMCAnalysis } from '@/types/tradeRoom';

export default function TradeRoomPage() {
  // State
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1H');
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [analysis, setAnalysis] = useState<SMCAnalysis | null>(null);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [loading, setLoading] = useState({ watchlist: true, analysis: true });
  
  // UI State
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [watchlistCollapsed, setWatchlistCollapsed] = useState(true);
  const [showAnalysis, setShowAnalysis] = useState(false);

  // Fetch watchlist data
  const fetchWatchlist = useCallback(async () => {
    setLoading(prev => ({ ...prev, watchlist: true }));
    try {
      const data = await getMockWatchlist();
      setWatchlist(data);
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
    } finally {
      setLoading(prev => ({ ...prev, watchlist: false }));
    }
  }, []);

  // Fetch SMC analysis
  const fetchAnalysis = useCallback(async () => {
    setLoading(prev => ({ ...prev, analysis: true }));
    try {
      const data = await getMockSMCAnalysis(selectedSymbol, selectedTimeframe);
      setAnalysis(data);
    } catch (error) {
      console.error('Failed to fetch analysis:', error);
    } finally {
      setLoading(prev => ({ ...prev, analysis: false }));
    }
  }, [selectedSymbol, selectedTimeframe]);

  // Initial data fetch - runs once on mount
  useEffect(() => {
    fetchWatchlist();
    fetchAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch analysis when symbol/timeframe changes (but not on initial mount)
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    fetchAnalysis();
  }, [selectedSymbol, selectedTimeframe, fetchAnalysis]);

  // Watchlist auto-refresh - every 30 seconds (reduced from 10s)
  useEffect(() => {
    const interval = setInterval(fetchWatchlist, 30000);
    return () => clearInterval(interval);
  }, [fetchWatchlist]);

  // Handle symbol selection
  const handleSymbolSelect = (symbol: string) => {
    setSelectedSymbol(symbol);
    setWatchlistCollapsed(true);
    setShowMobileMenu(false);
  };

  // Handle price update from chart
  const handlePriceUpdate = (price: number) => {
    setCurrentPrice(price);
  };

  // Refresh all data
  const handleRefresh = () => {
    fetchWatchlist();
    fetchAnalysis();
  };

  return (
    <TooltipProvider>
      <div 
        className="h-screen flex flex-col bg-background overflow-hidden"
        data-testid="trade-room"
      >
        {/* ============================================
            HEADER - Mobile & Desktop
        ============================================ */}
        <header className="flex-shrink-0 border-b border-border/30 bg-card/50 backdrop-blur-sm z-20">
          <div className="flex items-center justify-between px-3 py-2">
            {/* Left: Logo & Symbol */}
            <div className="flex items-center gap-3">
              {/* Mobile menu toggle */}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-muted/50"
                data-testid="mobile-menu-toggle"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {/* Logo */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">W</span>
                </div>
                <span className="hidden sm:block font-semibold">WeTradeDaily</span>
              </div>

              {/* Symbol & Price */}
              <div className="flex items-center gap-2 pl-3 border-l border-border/30">
                <span className="font-bold">{selectedSymbol.replace('USDT', '')}</span>
                <span className="text-lg font-mono text-primary">
                  ${currentPrice.toLocaleString(undefined, { 
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2 
                  })}
                </span>
              </div>
            </div>

            {/* Center: Timeframe (Desktop) */}
            <div className="hidden md:block">
              <TimeframeSelector 
                selected={selectedTimeframe}
                onChange={setSelectedTimeframe}
              />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              {/* Bias & Confidence (Desktop) */}
              <div className="hidden lg:flex items-center gap-2">
                <BiasIndicator bias={analysis?.bias ?? null} loading={loading.analysis} />
                <ConfidenceScore score={analysis?.confidenceScore ?? 0} loading={loading.analysis} />
              </div>

              {/* Mobile Analysis Toggle */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setShowAnalysis(!showAnalysis)}
                data-testid="analysis-toggle"
              >
                <BarChart3 className="w-4 h-4" />
              </Button>

              {/* Refresh */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                data-testid="refresh-btn"
              >
                <RefreshCw className={cn(
                  'w-4 h-4',
                  (loading.analysis || loading.watchlist) && 'animate-spin'
                )} />
              </Button>

              {/* Settings */}
              <Button variant="ghost" size="sm" className="hidden sm:flex">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Mobile: Timeframe selector */}
          <div className="md:hidden px-3 pb-2 overflow-x-auto">
            <TimeframeSelector 
              selected={selectedTimeframe}
              onChange={setSelectedTimeframe}
            />
          </div>

          {/* Mobile: Bias & Confidence */}
          <div className="lg:hidden flex items-center gap-2 px-3 pb-2 overflow-x-auto">
            <BiasIndicator bias={analysis?.bias ?? null} loading={loading.analysis} />
            <ConfidenceScore score={analysis?.confidenceScore ?? 0} loading={loading.analysis} />
          </div>
        </header>

        {/* ============================================
            MAIN CONTENT - 3 Panel Layout
        ============================================ */}
        <div className="flex-1 flex overflow-hidden relative">
          
          {/* LEFT PANEL: Watchlist */}
          {/* Mobile: Slide-in drawer */}
          <div className={cn(
            'lg:w-52 xl:w-60 flex-shrink-0 transition-all duration-300',
            'absolute lg:relative inset-y-0 left-0 z-10',
            'lg:translate-x-0',
            // Solid background for the panel
            'bg-[#0d1117] lg:bg-card/95',
            showMobileMenu ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}>
            <MobileWatchlist
              items={watchlist}
              selectedSymbol={selectedSymbol}
              onSelect={handleSymbolSelect}
              isCollapsed={false}
            />
          </div>

          {/* Mobile: Backdrop with blur when menu open */}
          {showMobileMenu && (
            <div 
              className="lg:hidden absolute inset-0 bg-black/60 backdrop-blur-sm z-[5]"
              onClick={() => setShowMobileMenu(false)}
            />
          )}

          {/* CENTER PANEL: Chart */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Mobile: Collapsed watchlist */}
            <div className="lg:hidden">
              <MobileWatchlist
                items={watchlist}
                selectedSymbol={selectedSymbol}
                onSelect={handleSymbolSelect}
                isCollapsed={watchlistCollapsed}
                onToggleCollapse={() => setWatchlistCollapsed(!watchlistCollapsed)}
              />
            </div>

            {/* Chart Area */}
            <div className="flex-1 p-2 min-h-0">
              <div className="w-full h-full rounded-lg border border-border/30 overflow-hidden">
                <DemoChart
                  symbol={selectedSymbol}
                  timeframe={selectedTimeframe}
                  onPriceUpdate={handlePriceUpdate}
                />
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: SMC Analysis */}
          {/* Mobile: Bottom sheet */}
          <div className={cn(
            'lg:w-72 xl:w-80 flex-shrink-0 border-l border-border/30',
            // Solid background - dark theme
            'bg-[#0d1117] lg:bg-[#0d1117]/95',
            'lg:block overflow-y-auto',
            // Mobile: slide up panel
            'fixed lg:relative inset-x-0 bottom-0 lg:inset-auto',
            'transition-transform duration-300 ease-out',
            'rounded-t-2xl lg:rounded-none',
            'max-h-[70vh] lg:max-h-none',
            showAnalysis ? 'translate-y-0' : 'translate-y-full lg:translate-y-0',
            'z-20 lg:z-0',
            // Shadow for mobile bottom sheet
            'shadow-[0_-4px_20px_rgba(0,0,0,0.5)] lg:shadow-none'
          )}>
            {/* Mobile drag handle */}
            <div className="lg:hidden flex justify-center py-2">
              <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
            </div>

            {/* Analysis Header */}
            <div className="sticky top-0 bg-card/90 backdrop-blur-sm border-b border-border/30 px-3 py-2 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">SMC Analysis</h2>
                  <p className="text-xs text-muted-foreground">
                    {selectedSymbol} • {selectedTimeframe}
                  </p>
                </div>
                <button
                  onClick={() => setShowAnalysis(false)}
                  className="lg:hidden p-1 rounded hover:bg-muted/50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Analysis Panels */}
            <div className="divide-y divide-border/30">
              <MarketStructurePanel 
                data={analysis?.marketStructure ?? null}
                loading={loading.analysis}
              />
              
              <LiquidityZonesPanel 
                zones={analysis?.liquidityZones ?? []}
                currentPrice={currentPrice}
                loading={loading.analysis}
              />
              
              <FairValueGapsPanel 
                gaps={analysis?.fairValueGaps ?? []}
                loading={loading.analysis}
              />
              
              <OrderBlocksPanel 
                blocks={analysis?.orderBlocks ?? []}
                loading={loading.analysis}
              />
              
              <PremiumDiscountPanel 
                data={analysis?.premiumDiscount ?? null}
                loading={loading.analysis}
              />
              
              <RiskModelPanel 
                data={analysis?.riskModel ?? null}
                currentPrice={currentPrice}
                loading={loading.analysis}
              />
            </div>
          </div>

          {/* Mobile: Analysis backdrop with blur */}
          {showAnalysis && (
            <div 
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-10"
              onClick={() => setShowAnalysis(false)}
            />
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
