/**
 * Market Bias Indicator Component
 * Displays bullish/bearish/neutral bias with visual indicator
 */

import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MarketBias, BiasDirection } from '@/types/tradeRoom';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface BiasIndicatorProps {
  bias: MarketBias | null;
  loading?: boolean;
}

const BIAS_CONFIG: Record<BiasDirection, {
  icon: typeof TrendingUp;
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}> = {
  bullish: {
    icon: TrendingUp,
    label: 'Bullish',
    bgClass: 'bg-green-500/10',
    textClass: 'text-green-400',
    borderClass: 'border-green-500/30',
  },
  bearish: {
    icon: TrendingDown,
    label: 'Bearish',
    bgClass: 'bg-red-500/10',
    textClass: 'text-red-400',
    borderClass: 'border-red-500/30',
  },
  neutral: {
    icon: Minus,
    label: 'Neutral',
    bgClass: 'bg-yellow-500/10',
    textClass: 'text-yellow-400',
    borderClass: 'border-yellow-500/30',
  },
};

export function BiasIndicator({ bias, loading }: BiasIndicatorProps) {
  if (loading || !bias) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded-lg animate-pulse">
        <div className="w-4 h-4 bg-muted rounded" />
        <div className="w-16 h-4 bg-muted rounded" />
      </div>
    );
  }

  const config = BIAS_CONFIG[bias.direction];
  const Icon = config.icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div 
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg border cursor-help transition-all',
            config.bgClass,
            config.borderClass,
            'hover:scale-[1.02]'
          )}
          data-testid="bias-indicator"
        >
          <Icon className={cn('w-4 h-4', config.textClass)} />
          <span className={cn('text-sm font-semibold', config.textClass)}>
            {config.label}
          </span>
          <div className="flex items-center gap-1 ml-1">
            <div className={cn(
              'w-1.5 h-1.5 rounded-full',
              bias.strength > 70 ? config.textClass.replace('text-', 'bg-') : 'bg-muted'
            )} />
            <div className={cn(
              'w-1.5 h-1.5 rounded-full',
              bias.strength > 50 ? config.textClass.replace('text-', 'bg-') : 'bg-muted'
            )} />
            <div className={cn(
              'w-1.5 h-1.5 rounded-full',
              bias.strength > 30 ? config.textClass.replace('text-', 'bg-') : 'bg-muted'
            )} />
          </div>
          <Info className="w-3 h-3 text-muted-foreground ml-1" />
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[280px]">
        <div className="space-y-1">
          <div className="font-medium">{config.label} Bias ({bias.strength}%)</div>
          <div className="text-xs text-muted-foreground">{bias.reasoning}</div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export default BiasIndicator;
