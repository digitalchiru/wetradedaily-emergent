import { Shield, AlertTriangle, TrendingDown, Gauge, BarChart3, Zap, Activity, CircleAlert } from "lucide-react";
import type { RiskStabilityData, RiskMetrics, BehaviorFlag } from "@/data/performanceLabData";

interface RiskAnalyticsProps {
  data: RiskStabilityData | null;
  isLoading?: boolean;
}

const RiskAnalytics = ({ data, isLoading }: RiskAnalyticsProps) => {
  if (isLoading || !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="glass-card rounded-xl p-4 sm:p-5 h-32 bg-secondary/30" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-3 h-24 bg-secondary/30" />
          ))}
        </div>
        <div className="glass-card rounded-xl p-4 sm:p-5 h-40 bg-secondary/30" />
      </div>
    );
  }

  const { score, metrics, behavior_flags, recommendation } = data;

  const riskMetricCards = [
    { 
      label: "RISK PER TRADE", 
      value: `${metrics.risk_per_trade}%`, 
      target: "< 2%", 
      ok: metrics.risk_per_trade < 2 
    },
    { 
      label: "LOT CONSISTENCY", 
      value: `${metrics.lot_consistency.toFixed(0)}/100`, 
      target: "> 70", 
      ok: metrics.lot_consistency > 70 
    },
    { 
      label: "CONSECUTIVE LOSSES", 
      value: metrics.consecutive_losses.toString(), 
      target: "< 5", 
      ok: metrics.consecutive_losses < 5 
    },
    { 
      label: "LARGEST SINGLE LOSS", 
      value: `-${metrics.largest_single_loss_percent}%`, 
      target: "< 5%", 
      ok: metrics.largest_single_loss_percent < 5 
    },
    { 
      label: "MARGIN USAGE", 
      value: `${metrics.margin_usage_percent.toFixed(0)}%`, 
      target: "< 50%", 
      ok: metrics.margin_usage_percent < 50 
    },
    { 
      label: "OVERLEVERAGING", 
      value: metrics.overleveraging_flag ? "Detected" : "None", 
      target: "—", 
      ok: !metrics.overleveraging_flag 
    },
  ];

  const getScoreColor = () => {
    if (score >= 75) return "text-primary";
    if (score >= 50) return "text-warn";
    return "text-loss";
  };

  const getProgressGradient = () => {
    // Create a gradient from red to yellow to green
    return `linear-gradient(to right, 
      hsl(var(--loss)) 0%, 
      hsl(var(--loss)) ${Math.min(score, 33)}%, 
      hsl(var(--warn)) ${Math.max(score - 33, 0)}%, 
      hsl(var(--warn)) ${Math.min(score, 66)}%,
      hsl(var(--primary)) ${Math.max(score - 66, 0)}%, 
      hsl(var(--primary)) 100%
    )`;
  };

  const behaviorIcons: Record<string, typeof AlertTriangle> = {
    "Martingale Pattern": AlertTriangle,
    "Revenge Trading": Zap,
    "Overtrading": BarChart3,
    "Lot Spike": TrendingDown,
  };

  return (
    <div className="space-y-4" data-testid="risk-analytics">
      {/* Risk Stability Score */}
      <div className="glass-card rounded-xl p-4 sm:p-5" data-testid="risk-stability-score">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Risk Stability Score</h3>
          </div>
          <div className={`text-2xl font-mono font-bold ${getScoreColor()}`}>
            {score}<span className="text-sm text-muted-foreground">/100</span>
          </div>
        </div>
        
        {/* Progress bar with gradient */}
        <div className="h-2.5 rounded-full bg-secondary overflow-hidden relative">
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              background: "linear-gradient(to right, hsl(var(--loss)), hsl(var(--warn)), hsl(var(--primary)))"
            }}
          />
          <div 
            className="absolute inset-0 bg-secondary rounded-full transition-all duration-500"
            style={{ 
              left: `${score}%`,
              right: 0
            }}
          />
        </div>
        
        <p className="text-[10px] text-muted-foreground mt-2">{recommendation}</p>
      </div>

      {/* Risk Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {riskMetricCards.map((m) => (
          <div 
            key={m.label} 
            className="glass-card rounded-xl p-3 border border-border/30"
            data-testid={`risk-metric-${m.label.toLowerCase().replace(/\s/g, "-")}`}
          >
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">{m.label}</p>
            <p className="text-base font-mono font-bold text-foreground">{m.value}</p>
            <p className={`text-[10px] mt-0.5 ${m.ok ? "text-primary" : "text-loss"}`}>
              Target: {m.target}
            </p>
          </div>
        ))}
      </div>

      {/* Behavior Detection */}
      <div className="glass-card rounded-xl p-4 sm:p-5" data-testid="behavior-detection">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-warn" />
          Behavior Detection
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {behavior_flags.map((flag) => {
            const Icon = behaviorIcons[flag.name] || AlertTriangle;
            const isDetected = flag.severity === "detected";
            const isWarning = flag.severity === "warning";
            
            return (
              <div 
                key={flag.name} 
                className={`rounded-lg p-3 border transition-colors ${
                  isDetected 
                    ? "bg-loss/10 border-loss/30" 
                    : isWarning 
                      ? "bg-warn/10 border-warn/30"
                      : "bg-secondary/30 border-border/30"
                }`}
                data-testid={`behavior-flag-${flag.name.toLowerCase().replace(/\s/g, "-")}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-3.5 h-3.5 ${
                    isDetected ? "text-loss" : isWarning ? "text-warn" : "text-muted-foreground"
                  }`} />
                  <span className="text-xs font-medium text-foreground">{flag.name}</span>
                </div>
                <span className={`text-[10px] mt-1 block ${
                  isDetected ? "text-loss" : isWarning ? "text-warn" : "text-primary"
                }`}>
                  {isDetected ? "⚠ Detected" : isWarning ? "⚠ Warning" : "✓ Clear"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RiskAnalytics;
