import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import { tradeRoomService, FairValueGap } from '@/services/tradeRoom';

interface FairValueGapsPanelProps {
  symbol: string;
  timeframe: string;
}

export function FairValueGapsPanel({ symbol, timeframe }: FairValueGapsPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [fvgs, setFvgs] = useState<FairValueGap[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await tradeRoomService.getFairValueGaps(symbol, timeframe);
      setFvgs(response.fair_value_gaps);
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

  const bullishFvgs = fvgs.filter(f => f.type === 'bullish');
  const bearishFvgs = fvgs.filter(f => f.type === 'bearish');

  const getFillColor = (percent: number) => {
    if (percent >= 75) return 'bg-green-500';
    if (percent >= 50) return 'bg-yellow-500';
    if (percent >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="border border-border/50 rounded-lg bg-card/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between hover:bg-card/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-purple-500">◇</span>
          <span className="font-medium text-sm">Fair Value Gaps</span>
          <span className="text-xs text-muted-foreground">({fvgs.length} active)</span>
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
                  <button onClick={fetchData} className="text-primary">
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <>
                  {fvgs.length === 0 ? (
                    <div className="text-xs text-muted-foreground text-center py-2">
                      No active Fair Value Gaps detected
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {fvgs.map((fvg, i) => (
                        <div
                          key={i}
                          className={`text-xs p-2 rounded border ${
                            fvg.type === 'bullish'
                              ? 'border-green-500/30 bg-green-500/10'
                              : 'border-red-500/30 bg-red-500/10'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-1">
                              {fvg.type === 'bullish' ? (
                                <TrendingUp className="w-3 h-3 text-green-500" />
                              ) : (
                                <TrendingDown className="w-3 h-3 text-red-500" />
                              )}
                              <span className="capitalize">{fvg.type}</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              {fvg.size_percent.toFixed(3)}% range
                            </span>
                          </div>

                          <div className="flex justify-between font-mono mb-2">
                            <span>${fvg.bottom.toLocaleString()}</span>
                            <span className="text-muted-foreground">→</span>
                            <span>${fvg.top.toLocaleString()}</span>
                          </div>

                          {/* Fill Progress Bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span>Fill Progress</span>
                              <span>{fvg.filled_percent.toFixed(1)}%</span>
                            </div>
                            <div className="h-1.5 bg-background rounded-full overflow-hidden">
                              <div
                                className={`h-full ${getFillColor(fvg.filled_percent)} transition-all`}
                                style={{ width: `${fvg.filled_percent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-[10px] text-muted-foreground">
                    Imbalances where price may return to rebalance
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
