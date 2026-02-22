import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowUp, ArrowDown, RefreshCw } from 'lucide-react';
import { tradeRoomService, LiquidityZone } from '@/services/tradeRoom';

interface LiquidityZonesPanelProps {
  symbol: string;
  timeframe: string;
}

export function LiquidityZonesPanel({ symbol, timeframe }: LiquidityZonesPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [zones, setZones] = useState<LiquidityZone[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await tradeRoomService.getLiquidityZones(symbol, timeframe);
      setZones(response.liquidity_zones);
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

  const buyZones = zones.filter(z => z.type === 'buy_side');
  const sellZones = zones.filter(z => z.type === 'sell_side');

  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'strong': return 'bg-primary/20 text-primary border-primary/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default: return 'bg-muted/20 text-muted-foreground border-muted/30';
    }
  };

  return (
    <div className="border border-border/50 rounded-lg bg-card/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between hover:bg-card/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-blue-500">💧</span>
          <span className="font-medium text-sm">Liquidity Zones</span>
          <span className="text-xs text-muted-foreground">({zones.length})</span>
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
                  {/* Buy-side Liquidity */}
                  {buyZones.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-xs text-green-500">
                        <ArrowUp className="w-3 h-3" />
                        <span>Buy-Side Liquidity (Above)</span>
                      </div>
                      {buyZones.map((zone, i) => (
                        <div
                          key={`buy-${i}`}
                          className={`text-xs p-2 rounded border ${getStrengthColor(zone.strength)}`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono">${zone.price.toLocaleString()}</span>
                            <span className="capitalize text-[10px]">{zone.strength}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1 text-[10px] opacity-70">
                            <span>{zone.touches} touches</span>
                            <span>+{zone.distance_percent}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Current Price Divider */}
                  <div className="flex items-center gap-2 py-1">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-[10px] text-muted-foreground">
                      Current: ${currentPrice.toLocaleString()}
                    </span>
                    <div className="flex-1 h-px bg-border" />
                  </div>

                  {/* Sell-side Liquidity */}
                  {sellZones.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-xs text-red-500">
                        <ArrowDown className="w-3 h-3" />
                        <span>Sell-Side Liquidity (Below)</span>
                      </div>
                      {sellZones.map((zone, i) => (
                        <div
                          key={`sell-${i}`}
                          className={`text-xs p-2 rounded border ${getStrengthColor(zone.strength)}`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono">${zone.price.toLocaleString()}</span>
                            <span className="capitalize text-[10px]">{zone.strength}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1 text-[10px] opacity-70">
                            <span>{zone.touches} touches</span>
                            <span>-{zone.distance_percent}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {zones.length === 0 && (
                    <div className="text-xs text-muted-foreground text-center py-2">
                      No significant liquidity zones detected
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
