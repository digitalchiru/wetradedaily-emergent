import { TrendingUp, TrendingDown, Target, BarChart3, Percent, Hash, Shield, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, ComposedChart } from "recharts";
import type { OverviewMetrics, EquityCurvePoint } from "@/data/performanceLabData";

interface PerformanceDashboardProps {
  metrics: OverviewMetrics | null;
  equityCurve: EquityCurvePoint[];
  isLoading?: boolean;
}

const PerformanceDashboard = ({ metrics, equityCurve, isLoading }: PerformanceDashboardProps) => {
  if (isLoading || !metrics) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-3 sm:p-3.5 h-20 bg-secondary/30" />
          ))}
        </div>
        <div className="glass-card rounded-xl p-4 sm:p-5 h-[280px] bg-secondary/30" />
      </div>
    );
  }

  const kpis = [
    { 
      label: "TOTAL RETURN", 
      value: `${metrics.total_return_percent >= 0 ? "+" : ""}${metrics.total_return_percent}%`, 
      icon: TrendingUp, 
      color: metrics.total_return_percent >= 0 ? "text-primary" : "text-loss" 
    },
    { 
      label: "MONTHLY RETURN", 
      value: `${metrics.monthly_return_percent >= 0 ? "+" : ""}${metrics.monthly_return_percent}%`, 
      icon: TrendingUp, 
      color: metrics.monthly_return_percent >= 0 ? "text-primary" : "text-loss" 
    },
    { 
      label: "MAX DRAWDOWN", 
      value: `-${Math.abs(metrics.max_drawdown_percent)}%`, 
      icon: TrendingDown, 
      color: "text-loss" 
    },
    { 
      label: "CURRENT DD", 
      value: `-${Math.abs(metrics.current_drawdown_percent)}%`, 
      icon: Shield, 
      color: metrics.current_drawdown_percent > 5 ? "text-loss" : "text-warn" 
    },
    { 
      label: "WIN RATE", 
      value: `${metrics.win_rate_percent}%`, 
      icon: Target, 
      color: "text-primary" 
    },
    { 
      label: "PROFIT FACTOR", 
      value: metrics.profit_factor.toFixed(2), 
      icon: BarChart3, 
      color: "text-foreground" 
    },
    { 
      label: "AVG R:R", 
      value: `1:${metrics.avg_rr.toFixed(1)}`, 
      icon: Percent, 
      color: "text-foreground" 
    },
    { 
      label: "TOTAL TRADES", 
      value: metrics.total_trades.toString(), 
      icon: Hash, 
      color: "text-muted-foreground" 
    },
  ];

  return (
    <div className="space-y-4" data-testid="overview-dashboard">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {kpis.map((kpi) => (
          <div 
            key={kpi.label} 
            className="glass-card rounded-xl p-3 sm:p-3.5 border border-border/30"
            data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s/g, "-")}`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <kpi.icon className={`w-3.5 h-3.5 ${kpi.color}`} />
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-lg sm:text-xl font-mono font-bold ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Equity Curve */}
      <div className="glass-card rounded-xl p-4 sm:p-5" data-testid="equity-curve-chart">
        <h3 className="text-sm font-semibold text-foreground mb-3">Equity & Balance Curve</h3>
        <div className="h-[200px] sm:h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={equityCurve} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
              <defs>
                <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} 
                axisLine={false} 
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} 
                axisLine={false} 
                tickLine={false}
                domain={["dataMin - 100", "dataMax + 100"]}
                tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
              />
              <Tooltip
                contentStyle={{ 
                  background: "hsl(var(--card))", 
                  border: "1px solid hsl(var(--border))", 
                  borderRadius: 8, 
                  fontSize: 11 
                }}
                labelStyle={{ color: "hsl(var(--foreground))", marginBottom: 4 }}
                formatter={(value: number, name: string) => [
                  `$${value.toLocaleString()}`,
                  name === "equity" ? "Equity" : "Balance"
                ]}
              />
              <Area 
                type="monotone" 
                dataKey="equity" 
                stroke="hsl(var(--primary))" 
                fill="url(#equityGradient)" 
                strokeWidth={2} 
                dot={false}
                name="equity"
              />
              <Line 
                type="monotone" 
                dataKey="balance" 
                stroke="hsl(var(--chart-3))" 
                strokeWidth={1.5} 
                dot={false} 
                strokeDasharray="4 4"
                name="balance"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-6 mt-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-primary rounded" />
            <span className="text-[10px] text-muted-foreground">Equity</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-chart-3 rounded" style={{ borderStyle: "dashed" }} />
            <span className="text-[10px] text-muted-foreground">Balance</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;
