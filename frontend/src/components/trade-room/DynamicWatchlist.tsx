import { useState, useEffect } from 'react';
import { Search, Plus, Star, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';
import { tradeRoomService, WatchlistItem } from '@/services/tradeRoom';
import { cn } from '@/lib/utils';

interface DynamicWatchlistProps {
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

const AVAILABLE_SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'XRPUSDT', 'BNBUSDT',
  'DOGEUSDT', 'ADAUSDT', 'AVAXUSDT', 'DOTUSDT', 'LINKUSDT',
  'MATICUSDT', 'AAVEUSDT'
];

export function DynamicWatchlist({ selectedSymbol, onSelectSymbol }: DynamicWatchlistProps) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchWatchlist = async () => {
    try {
      const response = await tradeRoomService.getWatchlist();
      setWatchlist(response.watchlist);
    } catch (err) {
      console.error('Failed to fetch watchlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
    const interval = setInterval(fetchWatchlist, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'Bullish': return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'Bearish': return <TrendingDown className="w-3 h-3 text-red-500" />;
      default: return <Minus className="w-3 h-3 text-yellow-500" />;
    }
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-500';
    if (change < 0) return 'text-red-500';
    return 'text-muted-foreground';
  };

  const formatPrice = (price: number) => {
    if (price >= 1000) return price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (price >= 1) return price.toFixed(2);
    return price.toFixed(6);
  };

  const filteredWatchlist = watchlist.filter(item =>
    item.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const availableToAdd = AVAILABLE_SYMBOLS.filter(
    s => !watchlist.find(w => w.symbol === s)
  );

  return (
    <div className="h-full flex flex-col bg-card/50 border-r border-border/50">
      {/* Header */}
      <div className="p-3 border-b border-border/50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Watchlist</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={fetchWatchlist}
              className="p-1.5 hover:bg-background/50 rounded transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button
              onClick={() => setShowAddModal(!showAddModal)}
              className="p-1.5 hover:bg-primary/20 rounded transition-colors"
              title="Add Symbol"
            >
              <Plus className="w-3.5 h-3.5 text-primary" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-background/50 border border-border/50 rounded focus:border-primary/50 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Add Symbol Modal */}
      {showAddModal && availableToAdd.length > 0 && (
        <div className="p-2 border-b border-border/50 bg-background/50 max-h-32 overflow-y-auto">
          <div className="text-[10px] text-muted-foreground mb-2">Add to watchlist:</div>
          <div className="flex flex-wrap gap-1">
            {availableToAdd.map(symbol => (
              <button
                key={symbol}
                onClick={() => {
                  tradeRoomService.addToWatchlist(symbol).then(() => {
                    fetchWatchlist();
                    setShowAddModal(false);
                  });
                }}
                className="text-[10px] px-2 py-1 bg-primary/10 hover:bg-primary/20 text-primary rounded transition-colors"
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Watchlist Items */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredWatchlist.length === 0 ? (
          <div className="text-center py-8 text-xs text-muted-foreground">
            {searchQuery ? 'No matching symbols' : 'Watchlist is empty'}
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {filteredWatchlist.map((item) => (
              <button
                key={item.symbol}
                onClick={() => onSelectSymbol(item.symbol)}
                className={cn(
                  "w-full p-3 text-left hover:bg-background/50 transition-colors",
                  selectedSymbol === item.symbol && "bg-primary/10 border-l-2 border-primary"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Star className={cn(
                      "w-3 h-3",
                      selectedSymbol === item.symbol ? "text-primary fill-primary" : "text-muted-foreground"
                    )} />
                    <span className="font-medium text-sm">{item.symbol}</span>
                  </div>
                  {getTrendIcon(item.trend)}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">${formatPrice(item.price)}</span>
                  <span className={cn("text-xs font-medium", getChangeColor(item.change))}>
                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                  </span>
                </div>

                {/* Trend Score Bar */}
                <div className="mt-2">
                  <div className="h-1 bg-background rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        item.trendScore >= 60 ? "bg-green-500" :
                        item.trendScore <= 40 ? "bg-red-500" : "bg-yellow-500"
                      )}
                      style={{ width: `${item.trendScore}%` }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-border/50">
        <div className="text-[10px] text-muted-foreground text-center">
          {watchlist.length} symbols • Auto-refresh 10s
        </div>
      </div>
    </div>
  );
}

export default DynamicWatchlist;
