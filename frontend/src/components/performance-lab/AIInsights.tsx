import { Sparkles, AlertTriangle, ShieldAlert, TrendingUp, Info } from "lucide-react";
import type { InsightsData, AIInsight, ConsistencyGrade } from "@/data/performanceLabData";

interface AIInsightsProps {
  data: InsightsData | null;
  isLoading?: boolean;
}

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

const AIInsights = ({ data, isLoading }: AIInsightsProps) => {
  if (isLoading || !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="glass-card rounded-xl p-4 sm:p-5 h-40 bg-secondary/30" />
        <div className="glass-card rounded-xl p-4 sm:p-5 h-64 bg-secondary/30" />
      </div>
    );
  }

  const { consistency, insights } = data;

  const getGradeColor = (grade: string) => {
    if (grade === "A") return "text-primary bg-primary/15";
    if (grade === "B") return "text-primary bg-primary/15";
    if (grade === "C") return "text-warn bg-warn/15";
    if (grade === "D") return "text-warn bg-warn/15";
    return "text-loss bg-loss/15";
  };

  return (
    <div className="space-y-4" data-testid="ai-insights">
      {/* Consistency Grade */}
      <div className="glass-card rounded-xl p-4 sm:p-5" data-testid="consistency-grade">
        <h3 className="text-sm font-semibold text-foreground mb-3">Consistency Grade</h3>
        <div className="flex items-center gap-4 mb-3">
          <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${getGradeColor(consistency.grade)}`}>
            <span className="text-3xl font-bold">{consistency.grade}</span>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
              <span>Monthly Consistency</span>
              <span className="font-mono">{consistency.monthly_consistency}%</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div 
                className="h-full rounded-full bg-primary transition-all duration-500" 
                style={{ width: `${consistency.monthly_consistency}%` }} 
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: "POSITIVE WEEKS", value: consistency.positive_weeks, color: "text-primary" },
            { label: "NEGATIVE WEEKS", value: consistency.negative_weeks, color: "text-loss" },
            { label: "BEST MONTH", value: consistency.best_month, color: "text-primary" },
            { label: "WORST MONTH", value: consistency.worst_month, color: "text-loss" },
          ].map((item) => (
            <div key={item.label} className="bg-secondary/30 rounded-lg p-2 border border-border/30">
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{item.label}</p>
              <p className={`text-sm font-mono font-bold ${item.color}`}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="glass-card rounded-xl p-4 sm:p-5" data-testid="ai-suggestions">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-chart-purple" />
          <h3 className="text-sm font-semibold text-foreground">AI Performance Insights</h3>
        </div>
        <div className="space-y-2">
          {insights.map((insight, i) => {
            const Icon = iconMap[insight.type];
            const colors = colorMap[insight.type];
            return (
              <div 
                key={i} 
                className={`flex items-start gap-2.5 rounded-lg p-3 border ${colors.bg} ${colors.border}`}
                data-testid={`insight-${i}`}
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${colors.icon}`} />
                <div>
                  <p className="text-xs text-foreground leading-relaxed">{insight.description}</p>
                  {insight.action && (
                    <p className="text-[10px] text-muted-foreground mt-1 italic">{insight.action}</p>
                  )}
                </div>
              </div>
            );
          })}
          {insights.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              No insights available yet. Keep trading to see your performance patterns.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
