/**
 * Inline Watchlist Component
 * Compact watchlist that sits near the chart area
 * Mobile-first, clean, modern design
 */

import { useState, useMemo } from 'react';
import { Star, Search, TrendingUp, TrendingDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WatchlistItem } from '@/types/tradeRoom';

interface InlineWatchlistProps {
  items: WatchlistItem[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
}

export function InlineWatchlist({ items, selectedSymbol, onSelect }: InlineWatchlistProps) {
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Filter items based on search and favorites
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.symbol.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFavorites = !showFavoritesOnly || item.isFavorite;
      return matchesSearch && matchesFavorites;
    });
  }, [items, searchQuery, showFavoritesOnly]);

  // Get selected item
  const selectedItem = items.find(item => item.symbol === selectedSymbol);

  return (
    <div className="bg-[#0d1117]/80 backdrop-blur-sm border-b border-border/30">
      {/* Search Row - Expandable */}
      {showSearch && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-border/20 animate-fade-in">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search symbols..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
            autoFocus
            data-testid="inline-watchlist-search"
          />
          <button
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              showFavoritesOnly ? 'bg-yellow-500/20 text-yellow-500' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Star className={cn('w-4 h-4', showFavoritesOnly && 'fill-yellow-500')} />
          </button>
          <button
            onClick={() => {
              setShowSearch(false);
              setSearchQuery('');
            }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Watchlist Row */}
      <div className="flex items-center gap-2 px-2 py-2">
        {/* Search Toggle */}
        <button
          onClick={() => setShowSearch(!showSearch)}
          className={cn(
            'p-2 rounded-lg transition-colors shrink-0',
            showSearch ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
          )}
          data-testid="watchlist-search-toggle"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Scrollable Symbol Pills */}
        <div className="flex-1 overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-1.5">
            {(showSearch ? filteredItems : items).map((item) => {
              const isSelected = item.symbol === selectedSymbol;
              const isPositive = item.change24h >= 0;

              return (
                <button
                  key={item.symbol}
                  onClick={() => onSelect(item.symbol)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all shrink-0',
                    'hover:scale-[1.02] active:scale-[0.98]',
                    isSelected
                      ? 'bg-primary/15 border-primary/40 shadow-[0_0_12px_rgba(0,255,136,0.1)]'
                      : 'bg-[#161b22] border-border/30 hover:border-border/60'
                  )}
                  data-testid={`inline-watchlist-${item.symbol}`}
                >
                  {/* Symbol */}
                  <span className={cn(
                    'text-xs font-semibold',
                    isSelected ? 'text-primary' : 'text-foreground'
                  )}>
                    {item.symbol.replace('USDT', '')}
                  </span>

                  {/* Price */}
                  <span className="text-[10px] text-muted-foreground font-mono">
                    ${item.price < 1 
                      ? item.price.toFixed(4) 
                      : item.price < 100 
                        ? item.price.toFixed(2)
                        : item.price.toLocaleString(undefined, { maximumFractionDigits: 0 })
                    }
                  </span>

                  {/* Change */}
                  <span className={cn(
                    'flex items-center gap-0.5 text-[10px] font-medium',
                    isPositive ? 'text-green-400' : 'text-red-400'
                  )}>
                    {isPositive ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {isPositive ? '+' : ''}{item.change24h.toFixed(1)}%
                  </span>

                  {/* Favorite Star */}
                  {item.isFavorite && (
                    <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Stats for Selected */}
        {selectedItem && (
          <div className="hidden md:flex items-center gap-3 pl-3 border-l border-border/30 shrink-0">
            <div className="text-right">
              <p className="text-[9px] text-muted-foreground uppercase">24h Vol</p>
              <p className="text-xs font-medium">{(selectedItem.volume24h / 1e6).toFixed(1)}M</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-muted-foreground uppercase">High</p>
              <p className="text-xs font-medium text-green-400">{(selectedItem.price * 1.02).toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-muted-foreground uppercase">Low</p>
              <p className="text-xs font-medium text-red-400">{(selectedItem.price * 0.98).toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Search Results Count */}
      {showSearch && searchQuery && (
        <div className="px-3 pb-2 text-[10px] text-muted-foreground">
          {filteredItems.length} symbol{filteredItems.length !== 1 ? 's' : ''} found
        </div>
      )}
    </div>
  );
}

export default InlineWatchlist;
