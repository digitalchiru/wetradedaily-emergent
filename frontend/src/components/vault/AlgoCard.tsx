import { Link } from "react-router-dom";
import { TrendingUp, Shield, BarChart3, ArrowRight, Zap } from "lucide-react";
import type { Algo } from "@/data/vaultAlgos";
import { RiskBadge } from "./RiskBadge";

interface AlgoCardProps {
  algo: Algo;
  index: number;
}

export const AlgoCard = ({ algo, index }: AlgoCardProps) => {
  return (
    <Link
      to={`/strategy-wall/${algo.id}`}
      className="group glass-card-hover rounded-xl p-5 block animate-fade-in"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start justify-between mb-4 gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">{algo.name}</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">{algo.type} · {algo.timeframe}</p>
        </div>
        <RiskBadge risk={algo.risk} />
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <MetricItem icon={<TrendingUp className="w-3.5 h-3.5 text-gain" />} label="30D Return" value={`+${algo.metrics.return30d}%`} valueClass="text-gain" barPct={Math.min(algo.metrics.return30d / 20 * 100, 100)} barColor="bg-gain" />
        <MetricItem icon={<Shield className="w-3.5 h-3.5 text-loss" />} label="Max DD" value={`${algo.metrics.maxDrawdown}%`} valueClass="text-loss" barPct={Math.min(algo.metrics.maxDrawdown / 15 * 100, 100)} barColor="bg-loss" />
        <MetricItem icon={<BarChart3 className="w-3.5 h-3.5 text-primary" />} label="Win Rate" value={`${algo.metrics.winRate}%`} valueClass="text-primary" barPct={algo.metrics.winRate} barColor="bg-primary" />
        <MetricItem icon={<Zap className="w-3.5 h-3.5 text-warn" />} label="Avg RR" value={algo.metrics.avgRR} valueClass="text-foreground" />
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/40">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Min Capital</span>
          <span className="text-xs font-mono-data font-semibold text-foreground">₹{(algo.minCapital / 1000).toFixed(0)}k</span>
        </div>
        <span className="text-xs text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0">
          View <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
};

const MetricItem = ({ icon, label, value, valueClass = "text-foreground", barPct, barColor }: {
  icon?: React.ReactNode; label: string; value: string; valueClass?: string; barPct?: number; barColor?: string;
}) => (
  <div className="bg-muted/40 rounded-lg p-2.5 border border-border/30">
    <div className="flex items-center gap-1.5 mb-1">
      {icon}
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
    <p className={`text-sm font-mono-data font-bold ${valueClass}`}>{value}</p>
    {barPct !== undefined && barColor && (
      <div className="metric-bar mt-1.5">
        <div className={`metric-bar-fill ${barColor}`} style={{ width: `${barPct}%`, opacity: 0.8 }} />
      </div>
    )}
  </div>
);
