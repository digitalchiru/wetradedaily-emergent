/**
 * SMC Accordion Panels
 * Collapsible panels for Smart Money Concepts analysis
 * Mobile-optimized with touch-friendly interactions
 */

import { useState } from 'react';
import { ChevronDown, TrendingUp, TrendingDown, Droplets, Layers, Box, Gauge, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { 
  MarketStructure, 
  LiquidityZone, 
  FairValueGap, 
  OrderBlock, 
  PremiumDiscount,
  RiskModel 
} from '@/types/tradeRoom';

// ============================================
// Base Accordion Component
// ============================================

interface AccordionPanelProps {
  title: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeColor?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function AccordionPanel({ 
  title, 
  icon, 
  badge,
  badgeColor = 'bg-primary/20 text-primary',
  defaultOpen = false, 
  children 
}: AccordionPanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div 
      className="border-b border-border/30 last:border-b-0"
      data-testid={`accordion-${title.toLowerCase().replace(/\s/g, '-')}`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-3 hover:bg-muted/20 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">{icon}</span>
          <span className="text-sm font-medium">{title}</span>
          {badge !== undefined && (
            <span className={cn('px-1.5 py-0.5 text-[10px] rounded-full', badgeColor)}>
              {badge}
            </span>
          )}
        </div>
        <ChevronDown 
          className={cn(
            'w-4 h-4 text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180'
          )} 
        />
      </button>
      
      <div className={cn(
        'overflow-hidden transition-all duration-200',
        isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
      )}>
        <div className="px-3 pb-3">
          {children}
        </div>
      </div>
    </div>
  );
}

// ============================================
// Market Structure Panel
// ============================================

interface MarketStructurePanelProps {
  data: MarketStructure | null;
  loading?: boolean;
}

export function MarketStructurePanel({ data, loading }: MarketStructurePanelProps) {
  if (loading || !data) {
    return (
      <AccordionPanel 
        title="Market Structure" 
        icon={<TrendingUp className="w-4 h-4" />}
        defaultOpen
      >
        <div className="space-y-2 animate-pulse">
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
        </div>
      </AccordionPanel>
    );
  }

  const trendConfig = {
    uptrend: { color: 'text-green-400', bg: 'bg-green-500/10', label: 'Uptrend' },
    downtrend: { color: 'text-red-400', bg: 'bg-red-500/10', label: 'Downtrend' },
    ranging: { color: 'text-yellow-400', bg: 'bg-yellow-500/10', label: 'Ranging' },
  };

  const config = trendConfig[data.trend];

  return (
    <AccordionPanel 
      title="Market Structure" 
      icon={<TrendingUp className="w-4 h-4" />}
      badge={config.label}
      badgeColor={`${config.bg} ${config.color}`}
      defaultOpen
    >
      <div className="space-y-3">
        {/* Trend indicator */}
        <div className={cn('p-2 rounded-lg text-sm', config.bg)}>
          <span className={cn('font-medium', config.color)}>{config.label}</span>
          <p className="text-xs text-muted-foreground mt-1">{data.description}</p>
        </div>

        {/* Key levels */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {data.lastHigherHigh && (
            <div className="p-2 bg-muted/30 rounded">
              <span className="text-muted-foreground">Last HH</span>
              <div className="font-mono text-green-400">${data.lastHigherHigh.toFixed(2)}</div>
            </div>
          )}
          {data.lastHigherLow && (
            <div className="p-2 bg-muted/30 rounded">
              <span className="text-muted-foreground">Last HL</span>
              <div className="font-mono text-green-400">${data.lastHigherLow.toFixed(2)}</div>
            </div>
          )}
        </div>

        {/* Structure breaks */}
        <div className="flex gap-2 text-xs">
          {data.breakOfStructure && (
            <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded">BOS Detected</span>
          )}
          {data.changeOfCharacter && (
            <span className="px-2 py-1 bg-yellow-500/10 text-yellow-400 rounded">CHoCH Alert</span>
          )}
        </div>
      </div>
    </AccordionPanel>
  );
}

// ============================================
// Liquidity Zones Panel
// ============================================

interface LiquidityZonesPanelProps {
  zones: LiquidityZone[];
  currentPrice: number;
  loading?: boolean;
}

export function LiquidityZonesPanel({ zones, currentPrice, loading }: LiquidityZonesPanelProps) {
  if (loading) {
    return (
      <AccordionPanel 
        title="Liquidity Zones" 
        icon={<Droplets className="w-4 h-4" />}
      >
        <div className="space-y-2 animate-pulse">
          <div className="h-8 bg-muted rounded" />
          <div className="h-8 bg-muted rounded" />
        </div>
      </AccordionPanel>
    );
  }

  const buyZones = zones.filter(z => z.type === 'buy-side');
  const sellZones = zones.filter(z => z.type === 'sell-side');

  return (
    <AccordionPanel 
      title="Liquidity Zones" 
      icon={<Droplets className="w-4 h-4" />}
      badge={zones.length}
    >
      <div className="space-y-3">
        {/* Buy-side liquidity */}
        <div>
          <div className="text-xs text-green-400 mb-1.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Buy-Side Liquidity (Above)
          </div>
          <div className="space-y-1">
            {buyZones.slice(0, 3).map((zone, i) => (
              <LiquidityZoneRow key={i} zone={zone} currentPrice={currentPrice} />
            ))}
          </div>
        </div>

        {/* Current price marker */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="flex-1 h-px bg-border/50" />
          <span>Current: ${currentPrice.toFixed(2)}</span>
          <div className="flex-1 h-px bg-border/50" />
        </div>

        {/* Sell-side liquidity */}
        <div>
          <div className="text-xs text-red-400 mb-1.5 flex items-center gap-1">
            <TrendingDown className="w-3 h-3" />
            Sell-Side Liquidity (Below)
          </div>
          <div className="space-y-1">
            {sellZones.slice(0, 3).map((zone, i) => (
              <LiquidityZoneRow key={i} zone={zone} currentPrice={currentPrice} />
            ))}
          </div>
        </div>
      </div>
    </AccordionPanel>
  );
}

function LiquidityZoneRow({ zone, currentPrice }: { zone: LiquidityZone; currentPrice: number }) {
  const strengthConfig = {
    strong: 'bg-primary/20 text-primary border-primary/30',
    moderate: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    weak: 'bg-muted/40 text-muted-foreground border-muted/50',
  };

  return (
    <div className={cn(
      'flex items-center justify-between p-2 rounded border text-xs',
      strengthConfig[zone.strength]
    )}>
      <div className="font-mono">${zone.price.toFixed(2)}</div>
      <div className="flex items-center gap-2">
        <span>{zone.touches} touches</span>
        <span className="capitalize">{zone.strength}</span>
        <span className={zone.distance > 0 ? 'text-green-400' : 'text-red-400'}>
          {zone.distance > 0 ? '+' : ''}{zone.distance.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

// ============================================
// Fair Value Gaps Panel
// ============================================

interface FairValueGapsPanelProps {
  gaps: FairValueGap[];
  loading?: boolean;
}

export function FairValueGapsPanel({ gaps, loading }: FairValueGapsPanelProps) {
  if (loading) {
    return (
      <AccordionPanel 
        title="Fair Value Gaps" 
        icon={<Layers className="w-4 h-4" />}
      >
        <div className="space-y-2 animate-pulse">
          <div className="h-12 bg-muted rounded" />
        </div>
      </AccordionPanel>
    );
  }

  const unfilledGaps = gaps.filter(g => !g.filled);

  return (
    <AccordionPanel 
      title="Fair Value Gaps" 
      icon={<Layers className="w-4 h-4" />}
      badge={`${unfilledGaps.length} unfilled`}
      badgeColor={unfilledGaps.length > 0 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-muted/40 text-muted-foreground'}
    >
      <div className="space-y-2">
        {gaps.map((gap, i) => (
          <div 
            key={i}
            className={cn(
              'p-2 rounded border text-xs',
              gap.type === 'bullish' ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5',
              gap.filled && 'opacity-50'
            )}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={cn(
                'font-medium capitalize',
                gap.type === 'bullish' ? 'text-green-400' : 'text-red-400'
              )}>
                {gap.type} FVG
              </span>
              <span className="text-muted-foreground">{gap.age}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono">${gap.lowPrice.toFixed(2)} - ${gap.highPrice.toFixed(2)}</span>
              <div className="flex items-center gap-1">
                <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      'h-full rounded-full',
                      gap.type === 'bullish' ? 'bg-green-400' : 'bg-red-400'
                    )}
                    style={{ width: `${gap.fillPercentage}%` }}
                  />
                </div>
                <span>{gap.fillPercentage}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AccordionPanel>
  );
}

// ============================================
// Order Blocks Panel
// ============================================

interface OrderBlocksPanelProps {
  blocks: OrderBlock[];
  loading?: boolean;
}

export function OrderBlocksPanel({ blocks, loading }: OrderBlocksPanelProps) {
  if (loading) {
    return (
      <AccordionPanel 
        title="Order Blocks" 
        icon={<Box className="w-4 h-4" />}
      >
        <div className="space-y-2 animate-pulse">
          <div className="h-10 bg-muted rounded" />
        </div>
      </AccordionPanel>
    );
  }

  const activeBlocks = blocks.filter(b => !b.mitigated);

  return (
    <AccordionPanel 
      title="Order Blocks" 
      icon={<Box className="w-4 h-4" />}
      badge={`${activeBlocks.length} active`}
    >
      <div className="space-y-2">
        {blocks.map((block, i) => (
          <div 
            key={i}
            className={cn(
              'p-2 rounded border text-xs',
              block.type === 'bullish' ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5',
              block.mitigated && 'opacity-50'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'capitalize font-medium',
                  block.type === 'bullish' ? 'text-green-400' : 'text-red-400'
                )}>
                  {block.type} OB
                </span>
                <span className="text-muted-foreground">{block.origin}</span>
              </div>
              <span className={cn(
                'px-1.5 py-0.5 rounded capitalize',
                block.strength === 'strong' ? 'bg-primary/20 text-primary' :
                block.strength === 'moderate' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-muted/40 text-muted-foreground'
              )}>
                {block.strength}
              </span>
            </div>
            <div className="font-mono mt-1">
              ${block.lowPrice.toFixed(2)} - ${block.highPrice.toFixed(2)}
            </div>
            {block.mitigated && (
              <span className="text-muted-foreground">Mitigated</span>
            )}
          </div>
        ))}
      </div>
    </AccordionPanel>
  );
}

// ============================================
// Premium/Discount Panel
// ============================================

interface PremiumDiscountPanelProps {
  data: PremiumDiscount | null;
  loading?: boolean;
}

export function PremiumDiscountPanel({ data, loading }: PremiumDiscountPanelProps) {
  if (loading || !data) {
    return (
      <AccordionPanel 
        title="Premium/Discount" 
        icon={<Gauge className="w-4 h-4" />}
      >
        <div className="space-y-2 animate-pulse">
          <div className="h-12 bg-muted rounded" />
        </div>
      </AccordionPanel>
    );
  }

  const zoneConfig = {
    premium: { color: 'text-red-400', bg: 'bg-red-500', label: 'Premium Zone' },
    equilibrium: { color: 'text-yellow-400', bg: 'bg-yellow-500', label: 'Equilibrium' },
    discount: { color: 'text-green-400', bg: 'bg-green-500', label: 'Discount Zone' },
  };

  const config = zoneConfig[data.currentZone];

  return (
    <AccordionPanel 
      title="Premium/Discount" 
      icon={<Gauge className="w-4 h-4" />}
      badge={config.label}
      badgeColor={`${config.bg}/20 ${config.color}`}
    >
      <div className="space-y-3">
        {/* Visual gauge */}
        <div className="relative h-8 rounded-lg overflow-hidden bg-gradient-to-r from-green-500/20 via-yellow-500/20 to-red-500/20">
          <div className="absolute inset-y-0 left-0 w-1/3 bg-green-500/10" />
          <div className="absolute inset-y-0 left-1/3 w-1/3 bg-yellow-500/10" />
          <div className="absolute inset-y-0 right-0 w-1/3 bg-red-500/10" />
          
          {/* Current position indicator */}
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-background shadow-lg"
            style={{ 
              left: `${Math.max(5, Math.min(95, 50 + data.percentageFromEQ * 5))}%` 
            }}
          />
          
          {/* Labels */}
          <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-medium">
            <span className="text-green-400">Discount</span>
            <span className="text-yellow-400">EQ</span>
            <span className="text-red-400">Premium</span>
          </div>
        </div>

        {/* Levels */}
        <div className="grid grid-cols-3 gap-2 text-xs text-center">
          <div className="p-2 bg-green-500/10 rounded">
            <div className="text-muted-foreground">Discount</div>
            <div className="font-mono text-green-400">${data.discountThreshold.toFixed(2)}</div>
          </div>
          <div className="p-2 bg-yellow-500/10 rounded">
            <div className="text-muted-foreground">Equilibrium</div>
            <div className="font-mono text-yellow-400">${data.equilibriumPrice.toFixed(2)}</div>
          </div>
          <div className="p-2 bg-red-500/10 rounded">
            <div className="text-muted-foreground">Premium</div>
            <div className="font-mono text-red-400">${data.premiumThreshold.toFixed(2)}</div>
          </div>
        </div>

        {/* Recommendation */}
        <div className={cn('p-2 rounded text-xs', `${config.bg}/10`)}>
          <span className={config.color}>{data.recommendation}</span>
        </div>
      </div>
    </AccordionPanel>
  );
}

// ============================================
// Risk Model Panel
// ============================================

interface RiskModelPanelProps {
  data: RiskModel | null;
  currentPrice: number;
  loading?: boolean;
}

export function RiskModelPanel({ data, currentPrice, loading }: RiskModelPanelProps) {
  if (loading || !data) {
    return (
      <AccordionPanel 
        title="Risk Model" 
        icon={<Target className="w-4 h-4" />}
      >
        <div className="space-y-2 animate-pulse">
          <div className="h-20 bg-muted rounded" />
        </div>
      </AccordionPanel>
    );
  }

  const isLong = data.takeProfit > data.entryPrice;

  return (
    <AccordionPanel 
      title="Risk Model" 
      icon={<Target className="w-4 h-4" />}
      badge={`${data.riskRewardRatio.toFixed(1)}R`}
      badgeColor="bg-primary/20 text-primary"
    >
      <div className="space-y-3">
        {/* Trade direction */}
        <div className={cn(
          'px-2 py-1 rounded text-xs font-medium inline-flex items-center gap-1',
          isLong ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        )}>
          {isLong ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {isLong ? 'Long Setup' : 'Short Setup'}
        </div>

        {/* Key levels */}
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-green-500/10 rounded text-xs">
            <span className="text-muted-foreground">Take Profit</span>
            <span className="font-mono text-green-400">${data.takeProfit.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-blue-500/10 rounded text-xs">
            <span className="text-muted-foreground">Entry</span>
            <span className="font-mono text-blue-400">${data.entryPrice.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-red-500/10 rounded text-xs">
            <span className="text-muted-foreground">Stop Loss</span>
            <span className="font-mono text-red-400">${data.stopLoss.toFixed(2)}</span>
          </div>
        </div>

        {/* Risk/Reward stats */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="p-2 bg-muted/30 rounded text-center">
            <div className="text-muted-foreground">R:R</div>
            <div className="font-bold text-primary">{data.riskRewardRatio.toFixed(2)}</div>
          </div>
          <div className="p-2 bg-muted/30 rounded text-center">
            <div className="text-muted-foreground">Risk</div>
            <div className="font-bold text-red-400">{data.riskPercentage.toFixed(1)}%</div>
          </div>
          <div className="p-2 bg-muted/30 rounded text-center">
            <div className="text-muted-foreground">Potential</div>
            <div className="font-bold text-green-400">+${data.potentialProfit.toFixed(0)}</div>
          </div>
        </div>
      </div>
    </AccordionPanel>
  );
}

export default AccordionPanel;
