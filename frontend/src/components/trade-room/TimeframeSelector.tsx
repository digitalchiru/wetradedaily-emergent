/**
 * Timeframe Selector Component
 * Mobile-optimized horizontal scroll selector
 */

import { cn } from '@/lib/utils';
import type { TimeframeSelectorProps } from '@/types/tradeRoom';

const DEFAULT_TIMEFRAMES = ['1m', '5m', '15m', '1H', '4H', '1D', '1W'];

export function TimeframeSelector({ 
  selected, 
  onChange, 
  timeframes = DEFAULT_TIMEFRAMES 
}: TimeframeSelectorProps) {
  return (
    <div 
      className="flex items-center gap-1 overflow-x-auto scrollbar-hide"
      data-testid="timeframe-selector"
    >
      {timeframes.map((tf) => (
        <button
          key={tf}
          onClick={() => onChange(tf)}
          className={cn(
            'px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap',
            'min-w-[40px] flex-shrink-0',
            selected === tf
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
          )}
          data-testid={`timeframe-${tf}`}
        >
          {tf}
        </button>
      ))}
    </div>
  );
}

export default TimeframeSelector;
