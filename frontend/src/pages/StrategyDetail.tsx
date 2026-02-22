import { useParams, Link } from "react-router-dom";
import { algos } from "@/data/vaultAlgos";
import { MetricCard } from "@/components/vault/MetricCard";
import { RiskBadge } from "@/components/vault/RiskBadge";
import { EnhancedRequestAccessModal } from "@/components/vault/EnhancedRequestAccessModal";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, Lock, ExternalLink, Clock, Target, Layers, AlertTriangle, TrendingUp, Shield,
} from "lucide-react";
import TickerBar from "@/components/trade-room/TickerBar";

const StrategyDetail = () => {
  const { id } = useParams();
  const algo = algos.find((a) => a.id === id);
  const [requestOpen, setRequestOpen] = useState(false);

  if (!algo) {
    return (
      <div className="flex h-screen flex-col bg-background">
        <TickerBar />
        <div className="container py-20 text-center px-4">
          <p className="text-muted-foreground">Strategy not found.</p>
          <Link to="/strategy-wall" className="text-primary text-sm mt-4 inline-block">← Back to Vault</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />
      <div className="flex-1 overflow-y-auto">
        <div className="container max-w-4xl py-6 sm:py-8 px-4">
          <Link to="/strategy-wall" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6 touch-target">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Vault
          </Link>

          {/* Header Card */}
          <div className="glass-card rounded-xl p-5 sm:p-6 mb-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 relative">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{algo.name}</h1>
                  <RiskBadge risk={algo.risk} />
                </div>
                <p className="text-sm text-muted-foreground">{algo.type} · {algo.timeframe}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {algo.pairs.map((p) => (
                    <span key={p} className="text-[11px] font-mono-data px-2 py-0.5 rounded bg-secondary border border-border/50 text-foreground/80">{p}</span>
                  ))}
                </div>
              </div>
              <Button onClick={() => setRequestOpen(true)} size="lg" className="gap-2 w-full sm:w-auto shadow-[0_0_20px_hsl(145_100%_39%/0.25)] shrink-0">
                <Lock className="w-4 h-4" /> Request Access
              </Button>
            </div>
          </div>

          {/* Performance Metrics */}
          <Section title="Performance Metrics" icon={<Target className="w-4 h-4" />} accentColor="primary">
            <div className="metric-grid">
              <MetricCard label="30-Day Return" value={`+${algo.metrics.return30d}%`} valueClass="text-gain" barPct={Math.min(algo.metrics.return30d / 20 * 100, 100)} barColor="bg-gain" />
              <MetricCard label="Max Drawdown" value={`${algo.metrics.maxDrawdown}%`} valueClass="text-loss" barPct={Math.min(algo.metrics.maxDrawdown / 15 * 100, 100)} barColor="bg-loss" />
              <MetricCard label="Win Rate" value={`${algo.metrics.winRate}%`} barPct={algo.metrics.winRate} barColor="bg-primary" />
              <MetricCard label="Profit Factor" value={`${algo.metrics.profitFactor}`} barPct={Math.min(algo.metrics.profitFactor / 3 * 100, 100)} barColor="bg-warn" />
              <MetricCard label="Sharpe Ratio" value={`${algo.metrics.sharpeRatio}`} barPct={Math.min(algo.metrics.sharpeRatio / 2.5 * 100, 100)} barColor="bg-primary" />
              <MetricCard label="Avg R:R" value={algo.metrics.avgRR} />
              <MetricCard label="Trade Frequency" value={algo.metrics.tradeFrequency} />
              <MetricCard label="Max Consec. Loss" value={`${algo.metrics.maxConsecutiveLoss}`} valueClass="text-loss" />
            </div>
            {algo.livePerformanceUrl && (
              <a href={algo.livePerformanceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary mt-4 hover:underline font-medium">
                <ExternalLink className="w-3.5 h-3.5" /> View Live Verified Performance
              </a>
            )}
          </Section>

          {/* Risk Profile */}
          <Section title="Risk Profile" icon={<AlertTriangle className="w-4 h-4" />} accentColor="warn">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoRow label="Risk Category" value={algo.riskProfile.category} highlight />
              <InfoRow label="Equity Swings" value={algo.riskProfile.equitySwings} />
              <InfoRow label="Best Conditions" value={algo.riskProfile.bestConditions} icon={<TrendingUp className="w-3 h-3 text-gain" />} />
              <InfoRow label="Worst Conditions" value={algo.riskProfile.worstConditions} icon={<Shield className="w-3 h-3 text-loss" />} />
            </div>
          </Section>

          {/* Capital Requirements */}
          <Section title="Capital Requirements" icon={<Layers className="w-4 h-4" />} accentColor="gain">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InfoRow label="Recommended" value={algo.capitalRequirements.recommended} highlight />
              <InfoRow label="Max Risk/Trade" value={algo.capitalRequirements.maxRiskPerTrade} />
              <InfoRow label="Lot Scaling" value={algo.capitalRequirements.lotScaling} />
            </div>
          </Section>

          {/* Strategy Logic */}
          <Section title="Strategy Logic" icon={<Clock className="w-4 h-4" />} accentColor="primary">
            <div className="glass-card rounded-xl p-4 sm:p-5 border-primary/15">
              <p className="text-sm text-foreground/80 leading-relaxed">{algo.logicSummary}</p>
              <div className="mt-4 pt-4 border-t border-border/40">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Broker Conditions</p>
                <p className="text-xs text-muted-foreground">{algo.brokerConditions}</p>
              </div>
            </div>
          </Section>

          {/* CTA */}
          <div className="glass-card rounded-xl p-5 sm:p-6 mb-6 text-center relative overflow-hidden border-primary/20">
            <div className="absolute inset-0 bg-primary/3 pointer-events-none" />
            <Lock className="w-6 h-6 text-primary mx-auto mb-3" />
            <h3 className="font-semibold text-base mb-1.5">Ready to get access?</h3>
            <p className="text-xs text-muted-foreground mb-4 max-w-xs mx-auto">Submit your IB-verified MT5 account for review. Approval within 24 hours.</p>
            <Button onClick={() => setRequestOpen(true)} className="gap-2 shadow-[0_0_20px_hsl(145_100%_39%/0.25)]">
              <Lock className="w-4 h-4" /> Request Access
            </Button>
          </div>

          {/* Disclaimer */}
          <div className="glass-card rounded-xl p-4 text-center border-warn/20">
            <p className="text-xs text-muted-foreground">
              <strong className="text-warn/90">Disclaimer:</strong> Past performance does not guarantee future results. Trade responsibly.
            </p>
          </div>

          <EnhancedRequestAccessModal open={requestOpen} onOpenChange={setRequestOpen} strategyId={algo.id} strategyName={algo.name} />
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, icon, children, accentColor = "primary" }: {
  title: string; icon: React.ReactNode; children: React.ReactNode; accentColor?: "primary" | "warn" | "gain";
}) => {
  const colorMap = { primary: "text-primary", warn: "text-warn", gain: "text-gain" };
  return (
    <section className="mb-6 sm:mb-8">
      <div className="flex items-center gap-2.5 mb-4">
        <div className={`p-1.5 rounded-lg bg-secondary border border-border/50 ${colorMap[accentColor]}`}>{icon}</div>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );
};

const InfoRow = ({ label, value, highlight, icon }: { label: string; value: string; highlight?: boolean; icon?: React.ReactNode }) => (
  <div className={`glass-card rounded-xl p-3.5 ${highlight ? "border-primary/20" : ""}`}>
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
    <div className="flex items-center gap-1.5">
      {icon}
      <p className={`text-sm font-medium ${highlight ? "text-primary" : "text-foreground"}`}>{value}</p>
    </div>
  </div>
);

export default StrategyDetail;
