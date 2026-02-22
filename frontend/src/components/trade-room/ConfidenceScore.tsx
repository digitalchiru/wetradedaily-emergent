/**
 * Confidence Score Component
 * Displays AI confidence score with visual gauge
 */

import { cn } from '@/lib/utils';
import { Brain, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ConfidenceScoreProps {
  score: number;  // 0-100
  loading?: boolean;
}

export function ConfidenceScore({ score, loading }: ConfidenceScoreProps) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded-lg animate-pulse">
        <div className="w-4 h-4 bg-muted rounded" />
        <div className="w-20 h-4 bg-muted rounded" />
      </div>
    );
  }

  // Determine score category
  const isHigh = score >= 75;
  const isMedium = score >= 50 && score < 75;
  const isLow = score < 50;

  const Icon = isHigh ? CheckCircle2 : isLow ? AlertTriangle : Brain;
  const colorClass = isHigh ? 'text-green-400' : isLow ? 'text-red-400' : 'text-yellow-400';
  const bgClass = isHigh ? 'bg-green-500/10 border-green-500/30' : isLow ? 'bg-red-500/10 border-red-500/30' : 'bg-yellow-500/10 border-yellow-500/30';

  return (
    <div 
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg border transition-all',
        bgClass
      )}
      data-testid="confidence-score"
    >
      <Icon className={cn('w-4 h-4', colorClass)} />
      <div className="flex flex-col">
        <span className="text-[10px] text-muted-foreground leading-none">Confidence</span>
        <span className={cn('text-sm font-bold leading-tight', colorClass)}>
          {score}%
        </span>
      </div>
      
      {/* Mini gauge */}
      <div className="w-16 h-1.5 bg-muted/50 rounded-full overflow-hidden ml-1">
        <div 
          className={cn(
            'h-full rounded-full transition-all duration-500',
            isHigh ? 'bg-green-400' : isLow ? 'bg-red-400' : 'bg-yellow-400'
          )}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export default ConfidenceScore;
