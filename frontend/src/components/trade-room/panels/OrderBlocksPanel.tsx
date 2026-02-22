import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, RefreshCw, Box } from 'lucide-react';
import { tradeRoomService, OrderBlock } from '@/services/tradeRoom';

interface OrderBlocksPanelProps {
  symbol: string;
  timeframe: string;
}

export function OrderBlocksPanel({ symbol, timeframe }: OrderBlocksPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [blocks, setBlocks] = useState<OrderBlock[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await tradeRoomService.getOrderBlocks(symbol, timeframe);
      setBlocks(response.order_blocks);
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

  const bullishBlocks = blocks.filter(b => b.type === 'bullish');
  const bearishBlocks = blocks.filter(b => b.type === 'bearish');

  const getStrengthBadge = (strength: string, impulse: number) => {
    const baseClass = 'text-[10px] px-1.5 py-0.5 rounded';
    switch (strength) {
      case 'strong':
        return `${baseClass} bg-primary/20 text-primary`;
      case 'medium':
        return `${baseClass} bg-yellow-500/20 text-yellow-500`;
      default:
        return `${baseClass} bg-muted/20 text-muted-foreground`;
    }
  };

  return (
    <div className="border border-border/50 rounded-lg bg-card/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between hover:bg-card/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Box className="w-4 h-4 text-orange-500" />
          <span className="font-medium text-sm">Order Blocks</span>
          <span className="text-xs text-muted-foreground">({blocks.length})</span>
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
                  {blocks.length === 0 ? (
                    <div className="text-xs text-muted-foreground text-center py-2">
                      No unmitigated Order Blocks detected
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {/* Bearish OBs (resistance above) */}
                      {bearishBlocks.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] text-red-500 uppercase tracking-wide">
                            Bearish OBs (Resistance)
                          </div>
                          {bearishBlocks.map((block, i) => (
                            <div
                              key={`bear-${i}`}
                              className="text-xs p-2 rounded border border-red-500/30 bg-red-500/10"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono">
                                  ${block.low.toLocaleString()} - ${block.high.toLocaleString()}
                                </span>
                                <span className={getStrengthBadge(block.strength, block.impulse_strength)}>
                                  {block.strength}
                                </span>
                              </div>
                              <div className="text-[10px] text-muted-foreground">
                                Impulse: {block.impulse_strength.toFixed(1)}x ATR
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Current Price */}
                      <div className="flex items-center gap-2 py-1">
                        <div className="flex-1 h-px bg-border" />
                        <span className="text-[10px] text-muted-foreground">
                          ${currentPrice.toLocaleString()}
                        </span>
                        <div className="flex-1 h-px bg-border" />
                      </div>

                      {/* Bullish OBs (support below) */}
                      {bullishBlocks.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] text-green-500 uppercase tracking-wide">
                            Bullish OBs (Support)
                          </div>
                          {bullishBlocks.map((block, i) => (
                            <div
                              key={`bull-${i}`}
                              className="text-xs p-2 rounded border border-green-500/30 bg-green-500/10"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono">
                                  ${block.low.toLocaleString()} - ${block.high.toLocaleString()}
                                </span>
                                <span className={getStrengthBadge(block.strength, block.impulse_strength)}>
                                  {block.strength}
                                </span>
                              </div>
                              <div className="text-[10px] text-muted-foreground">
                                Impulse: {block.impulse_strength.toFixed(1)}x ATR
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="text-[10px] text-muted-foreground">
                    Institutional entry zones with strong impulse moves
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
