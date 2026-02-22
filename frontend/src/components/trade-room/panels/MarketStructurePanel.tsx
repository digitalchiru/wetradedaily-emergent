import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, TrendingUp, TrendingDown, Minus, AlertTriangle, RefreshCw } from 'lucide-react';
import { tradeRoomService, MarketStructure } from '@/services/tradeRoom';

interface MarketStructurePanelProps {
  symbol: string;
  timeframe: string;
}

export function MarketStructurePanel({ symbol, timeframe }: MarketStructurePanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MarketStructure | null>(null);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await tradeRoomService.getMarketStructure(symbol, timeframe);
      setData(response.market_structure);
      setCurrentPrice(response.current_price);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [symbol, timeframe]);

  const getBiasColor = () => {
    if (!data) return 'text-muted-foreground';
    switch (data.bias) {
      case 'Bullish': return 'text-green-500';
      case 'Bearish': return 'text-red-500';
      default: return 'text-yellow-500';
    }
  };

  const getBiasIcon = () => {
    if (!data) return <Minus className="w-4 h-4" />;
    switch (data.bias) {
      case 'Bullish': return <TrendingUp className="w-4 h-4" />;
      case 'Bearish': return <TrendingDown className="w-4 h-4" />;
      default: return <Minus className="w-4 h-4" />;
    }
  };

  const getScoreStars = () => {
    if (!data) return '○○○○○';
    const filled = data.bias_score || 3;
    return '●'.repeat(filled) + '○'.repeat(5 - filled);
  };

  return (
    <div className="border border-border/50 rounded-lg bg-card/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between hover:bg-card/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className={`${getBiasColor()}`}>{getBiasIcon()}</span>
          <span className="font-medium text-sm">Market Structure</span>
          {data && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              data.bias === 'Bullish' ? 'bg-green-500/20 text-green-500' :
              data.bias === 'Bearish' ? 'bg-red-500/20 text-red-500' :
              'bg-yellow-500/20 text-yellow-500'
            }`}>
              {data.bias}
            </span>
          )}
        </div>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 pt-0 space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : error ? (
                <div className="flex items-center justify-between py-2">
                  <span className="text-xs text-red-500">{error}</span>
                  <button onClick={fetchData} className="text-primary hover:underline text-xs">
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>
              ) : data ? (
                <>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-background/50 rounded p-2">
                      <div className="text-muted-foreground">Trend</div>
                      <div className="font-medium">{data.trend}</div>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <div className="text-muted-foreground">Score</div>
                      <div className={`font-medium ${getBiasColor()}`}>{getScoreStars()}</div>
                    </div>
                  </div>

                  {data.structure_note && (
                    <div className="text-xs text-muted-foreground bg-background/50 rounded p-2">
                      {data.structure_note}
                    </div>
                  )}

                  {data.last_bos && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`w-2 h-2 rounded-full ${
                        data.last_bos.type === 'bullish' ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <span>BOS @ ${data.last_bos.level.toLocaleString()}</span>
                    </div>
                  )}

                  {data.last_choch && (
                    <div className="flex items-center gap-2 text-xs bg-yellow-500/10 rounded p-2">
                      <AlertTriangle className="w-3 h-3 text-yellow-500" />
                      <span className="text-yellow-500">CHoCH: {data.last_choch.significance}</span>
                    </div>
                  )}

                  <div className="text-[10px] text-muted-foreground">
                    Price: ${currentPrice.toLocaleString()}
                  </div>
                </>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
