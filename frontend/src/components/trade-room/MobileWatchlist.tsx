/**
 * Mobile-First Watchlist Component
 * Displays crypto symbols with live prices
 * Supports touch gestures and responsive layout
 */

import { useState, useMemo } from 'react';
import { Star, Search, ChevronDown, ChevronUp, TrendingUp, TrendingDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { WatchlistItem } from '@/types/tradeRoom';

interface MobileWatchlistProps {
  items: WatchlistItem[];
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function MobileWatchlist({
  items,
  selectedSymbol,
  onSelect,
  isCollapsed = false,
  onToggleCollapse,
}: MobileWatchlistProps) {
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

  // Mobile collapsed view - horizontal scroll
  if (isCollapsed) {
    return (
      <div className="bg-[#0d1117] border-b border-border/30">
        {/* Collapse Header */}
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-between px-3 py-2 text-xs text-muted-foreground"
          data-testid="watchlist-expand-btn"
        >
          <span className="font-medium">Watchlist ({items.length})</span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {/* Horizontal Scroll Items */}
        <div className="flex overflow-x-auto gap-2 px-3 pb-3 scrollbar-hide">
          {items.slice(0, 6).map((item) => (
            <button
              key={item.symbol}
              onClick={() => onSelect(item.symbol)}
              className={cn(
                'flex-shrink-0 px-3 py-2 rounded-lg border transition-all',
                'min-w-[100px] text-left',
                selectedSymbol === item.symbol
                  ? 'bg-primary/20 border-primary/50'
                  : 'bg-[#161b22] border-border/40 hover:border-border/60'
              )}
              data-testid={`watchlist-item-${item.symbol}`}
            >
              <div className="text-xs font-medium truncate">{item.symbol.replace('USDT', '')}</div>
              <div className={cn(
                'text-[10px] mt-0.5',
                item.change24h >= 0 ? 'text-green-400' : 'text-red-400'
              )}>
                {item.change24h >= 0 ? '+' : ''}{item.change24h.toFixed(2)}%
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Full expanded view
  return (
    <div 
      className="flex flex-col h-full bg-[#0d1117] border-r border-border/30"
      data-testid="watchlist-panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/30">
        <span className="text-sm font-semibold">Watchlist</span>
        <button
          onClick={onToggleCollapse}
          className="p-1 rounded hover:bg-muted/50 lg:hidden"
          data-testid="watchlist-collapse-btn"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>

      {/* Search & Filter */}
      <div className="p-2 space-y-2 border-b border-border/30">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 pl-7 text-xs bg-background/50"
            data-testid="watchlist-search"
          />
        </div>
        <button
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          className={cn(
            'flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors',
            showFavoritesOnly 
              ? 'bg-primary/20 text-primary' 
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Star className={cn('w-3 h-3', showFavoritesOnly && 'fill-primary')} />
          Favorites
        </button>
      </div>

      {/* Watchlist Items */}
      <div className="flex-1 overflow-y-auto">
        {filteredItems.map((item) => (
          <WatchlistRow
            key={item.symbol}
            item={item}
            isSelected={selectedSymbol === item.symbol}
            onSelect={() => onSelect(item.symbol)}
          />
        ))}
        
        {filteredItems.length === 0 && (
          <div className="p-4 text-center text-xs text-muted-foreground">
            No symbols found
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-border/30 text-[10px] text-muted-foreground">
        {items.length} symbols • Auto-refresh 10s
      </div>
    </div>
  );
}

// ============================================
// Watchlist Row Component
// ============================================

interface WatchlistRowProps {
  item: WatchlistItem;
  isSelected: boolean;
  onSelect: () => void;
}

function WatchlistRow({ item, isSelected, onSelect }: WatchlistRowProps) {
  const isPositive = item.change24h >= 0;

  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full flex items-center justify-between px-3 py-2.5 transition-all',
        'border-l-2 hover:bg-muted/30',
        isSelected 
          ? 'bg-primary/10 border-l-primary' 
          : 'border-l-transparent'
      )}
      data-testid={`watchlist-row-${item.symbol}`}
    >
      {/* Left: Symbol & Price */}
      <div className="flex items-center gap-2">
        {item.isFavorite && (
          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
        )}
        <div className="text-left">
          <div className="text-sm font-medium">{item.symbol.replace('USDT', '')}</div>
          <div className="text-xs text-muted-foreground">
            ${item.price.toLocaleString(undefined, { 
              minimumFractionDigits: item.price < 1 ? 4 : 2,
              maximumFractionDigits: item.price < 1 ? 4 : 2 
            })}
          </div>
        </div>
      </div>

      {/* Right: Change */}
      <div className={cn(
        'flex items-center gap-1 text-xs font-medium',
        isPositive ? 'text-green-400' : 'text-red-400'
      )}>
        {isPositive ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        {isPositive ? '+' : ''}{item.change24h.toFixed(2)}%
      </div>

      {/* Sparkline placeholder */}
      <div className={cn(
        'w-12 h-6 rounded overflow-hidden',
        isPositive ? 'bg-green-500/10' : 'bg-red-500/10'
      )}>
        <div 
          className={cn(
            'w-full h-full',
            isPositive ? 'bg-gradient-to-r from-transparent to-green-500/30' : 'bg-gradient-to-r from-transparent to-red-500/30'
          )} 
        />
      </div>
    </button>
  );
}

export default MobileWatchlist;
