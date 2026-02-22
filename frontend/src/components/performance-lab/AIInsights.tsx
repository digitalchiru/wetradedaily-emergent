import { Sparkles, AlertTriangle, ShieldAlert, TrendingUp, Info } from "lucide-react";
import { mockAIInsights } from "@/data/performanceLabData";

const iconMap = {
  warning: AlertTriangle,
  danger: ShieldAlert,
  success: TrendingUp,
  info: Info,
};

const colorMap = {
  warning: { bg: "bg-warn/10", border: "border-warn/30", icon: "text-warn" },
  danger: { bg: "bg-loss/10", border: "border-loss/30", icon: "text-loss" },
  success: { bg: "bg-primary/10", border: "border-primary/30", icon: "text-primary" },
  info: { bg: "bg-chart-blue/10", border: "border-chart-blue/30", icon: "text-chart-blue" },
};

const consistencyData = {
  grade: "B",
  monthlyConsistency: 68,
  positiveWeeks: 12,
  negativeWeeks: 6,
  bestMonth: "+8.4%",
  worstMonth: "-3.2%",
};

const AIInsights = () => (
  <div className="space-y-4">
    {/* Consistency Grade */}
    <div className="glass-card rounded-xl p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-foreground mb-3">Consistency Grade</h3>
      <div className="flex items-center gap-4 mb-3">
        <div className="w-16 h-16 rounded-xl bg-primary/15 flex items-center justify-center">
          <span className="text-3xl font-bold text-primary">{consistencyData.grade}</span>
        </div>
        <div className="flex-1">
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
            <span>Monthly Consistency</span>
            <span className="font-mono-data">{consistencyData.monthlyConsistency}%</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${consistencyData.monthlyConsistency}%` }} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Positive Weeks", value: consistencyData.positiveWeeks, color: "text-primary" },
          { label: "Negative Weeks", value: consistencyData.negativeWeeks, color: "text-loss" },
          { label: "Best Month", value: consistencyData.bestMonth, color: "text-primary" },
          { label: "Worst Month", value: consistencyData.worstMonth, color: "text-loss" },
        ].map((item) => (
          <div key={item.label} className="bg-secondary/30 rounded-lg p-2 border border-border/30">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{item.label}</p>
            <p className={`text-sm font-mono-data font-bold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>
    </div>

    {/* AI Suggestions */}
    <div className="glass-card rounded-xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-chart-purple" />
        <h3 className="text-sm font-semibold text-foreground">AI Performance Insights</h3>
      </div>
      <div className="space-y-2">
        {mockAIInsights.map((insight, i) => {
          const Icon = iconMap[insight.type];
          const colors = colorMap[insight.type];
          return (
            <div key={i} className={`flex items-start gap-2.5 rounded-lg p-3 border ${colors.bg} ${colors.border}`}>
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${colors.icon}`} />
              <p className="text-xs text-foreground leading-relaxed">{insight.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

export default AIInsights;
