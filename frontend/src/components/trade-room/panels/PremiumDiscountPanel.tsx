import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, RefreshCw, Target } from 'lucide-react';
import { tradeRoomService, PremiumDiscount } from '@/services/tradeRoom';

interface PremiumDiscountPanelProps {
  symbol: string;
  timeframe: string;
}

export function PremiumDiscountPanel({ symbol, timeframe }: PremiumDiscountPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PremiumDiscount | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await tradeRoomService.getPremiumDiscount(symbol, timeframe);
      setData(response.premium_discount);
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

  const getZoneColor = (zone: string) => {
    switch (zone) {
      case 'premium': return 'text-red-500 bg-red-500/10';
      case 'discount': return 'text-green-500 bg-green-500/10';
      default: return 'text-yellow-500 bg-yellow-500/10';
    }
  };

  const getZoneLabel = (zone: string) => {
    switch (zone) {
      case 'premium': return 'Premium Zone (Sell Area)';
      case 'discount': return 'Discount Zone (Buy Area)';
      default: return 'Equilibrium (Neutral)';
    }
  };

  return (
    <div className="border border-border/50 rounded-lg bg-card/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between hover:bg-card/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-cyan-500" />
          <span className="font-medium text-sm">Premium/Discount</span>
          {data && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${getZoneColor(data.current_zone)}`}>
              {data.current_zone.toUpperCase()}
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
                  <button onClick={fetchData} className="text-primary">
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>
              ) : data ? (
                <>
                  {/* Current Zone */}
                  <div className={`text-center p-2 rounded ${getZoneColor(data.current_zone)}`}>
                    <div className="text-sm font-medium">{getZoneLabel(data.current_zone)}</div>
                    <div className="text-xs opacity-70">{data.position_percent.toFixed(1)}% from low</div>
                  </div>

                  {/* Visual Range */}
                  <div className="relative">
                    {/* Range Bar */}
                    <div className="h-8 rounded-lg overflow-hidden flex">
                      <div className="flex-1 bg-green-500/30" />
                      <div className="flex-1 bg-yellow-500/30" />
                      <div className="flex-1 bg-red-500/30" />
                    </div>
                    
                    {/* Position Marker */}
                    <div
                      className="absolute top-0 h-8 w-0.5 bg-white"
                      style={{ left: `${Math.min(Math.max(data.position_percent, 0), 100)}%` }}
                    />
                    
                    {/* Labels */}
                    <div className="flex justify-between text-[10px] mt-1 text-muted-foreground">
                      <span>Discount</span>
                      <span>EQ (50%)</span>
                      <span>Premium</span>
                    </div>
                  </div>

                  {/* Key Levels */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-red-500">Swing High (0%)</span>
                      <span className="font-mono">${data.swing_high.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-yellow-500">Equilibrium (50%)</span>
                      <span className="font-mono">${data.equilibrium.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-green-500">Swing Low (100%)</span>
                      <span className="font-mono">${data.swing_low.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* OTE Zone */}
                  <div className="bg-primary/10 border border-primary/30 rounded p-2">
                    <div className="text-[10px] text-primary uppercase tracking-wide mb-1">
                      Optimal Trade Entry (OTE)
                    </div>
                    <div className="text-xs font-mono">
                      ${data.ote_high.toLocaleString()} - ${data.ote_low.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-1">
                      62% - 79% Fib retracement zone
                    </div>
                  </div>

                  {/* Fib Levels */}
                  <div className="space-y-1">
                    <div className="text-[10px] text-muted-foreground">Fibonacci Levels</div>
                    <div className="grid grid-cols-2 gap-1 text-[10px]">
                      {data.fib_levels && Object.entries(data.fib_levels).map(([level, price]) => (
                        <div key={level} className="flex justify-between bg-background/50 px-2 py-1 rounded">
                          <span className="text-muted-foreground">{level}</span>
                          <span className="font-mono">${price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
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
