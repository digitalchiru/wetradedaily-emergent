import { Shield, AlertTriangle, TrendingDown, Gauge, BarChart3, Zap } from "lucide-react";

const riskMetrics = [
  { label: "Risk Per Trade", value: "1.8%", target: "< 2%", ok: true },
  { label: "Lot Consistency", value: "72/100", target: "> 70", ok: true },
  { label: "Consecutive Losses", value: "3", target: "< 5", ok: true },
  { label: "Largest Single Loss", value: "-4.2%", target: "< 5%", ok: true },
  { label: "Margin Usage", value: "38%", target: "< 50%", ok: true },
  { label: "Overleveraging", value: "None", target: "—", ok: true },
];

const behaviorFlags = [
  { label: "Martingale Pattern", detected: false, icon: AlertTriangle },
  { label: "Revenge Trading", detected: true, icon: Zap },
  { label: "Overtrading", detected: false, icon: BarChart3 },
  { label: "Lot Spike", detected: true, icon: TrendingDown },
];

const RiskAnalytics = () => (
  <div className="space-y-4">
    {/* Risk Stability Score */}
    <div className="glass-card rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Risk Stability Score</h3>
        </div>
        <div className="text-2xl font-mono-data font-bold text-primary">74<span className="text-sm text-muted-foreground">/100</span></div>
      </div>
      <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-loss via-warn to-primary transition-all duration-1000" style={{ width: "74%" }} />
      </div>
      <p className="text-[10px] text-muted-foreground mt-2">Your risk management is above average. Focus on reducing lot spikes after losses.</p>
    </div>

    {/* Risk Metrics Grid */}
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
      {riskMetrics.map((m) => (
        <div key={m.label} className="glass-card rounded-xl p-3">
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">{m.label}</p>
          <p className="text-base font-mono-data font-bold text-foreground">{m.value}</p>
          <p className={`text-[10px] mt-0.5 ${m.ok ? "text-primary" : "text-loss"}`}>Target: {m.target}</p>
        </div>
      ))}
    </div>

    {/* Behavior Detection */}
    <div className="glass-card rounded-xl p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
        <Shield className="w-4 h-4 text-warn" />
        Behavior Detection
      </h3>
      <div className="grid grid-cols-2 gap-2.5">
        {behaviorFlags.map((f) => (
          <div key={f.label} className={`rounded-lg p-3 border ${f.detected ? "bg-loss/10 border-loss/30" : "bg-secondary/30 border-border/30"}`}>
            <div className="flex items-center gap-2">
              <f.icon className={`w-3.5 h-3.5 ${f.detected ? "text-loss" : "text-muted-foreground"}`} />
              <span className="text-xs font-medium text-foreground">{f.label}</span>
            </div>
            <span className={`text-[10px] mt-1 block ${f.detected ? "text-loss" : "text-primary"}`}>
              {f.detected ? "⚠ Detected" : "✓ Clear"}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default RiskAnalytics;
