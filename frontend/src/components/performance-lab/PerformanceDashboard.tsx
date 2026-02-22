import { TrendingUp, TrendingDown, Shield, Target, Activity, BarChart3, Percent, Hash } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { mockEquityCurve } from "@/data/performanceLabData";

const kpis = [
  { label: "Total Return", value: "+12.4%", icon: TrendingUp, color: "text-primary" },
  { label: "Monthly Return", value: "+3.2%", icon: TrendingUp, color: "text-primary" },
  { label: "Max Drawdown", value: "-6.8%", icon: TrendingDown, color: "text-loss" },
  { label: "Current DD", value: "-2.1%", icon: Shield, color: "text-warn" },
  { label: "Win Rate", value: "58%", icon: Target, color: "text-primary" },
  { label: "Profit Factor", value: "1.85", icon: BarChart3, color: "text-foreground" },
  { label: "Avg R:R", value: "1:2.1", icon: Percent, color: "text-foreground" },
  { label: "Total Trades", value: "142", icon: Hash, color: "text-muted-foreground" },
];

const PerformanceDashboard = () => (
  <div className="space-y-4">
    {/* KPI Cards */}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="glass-card rounded-xl p-3 sm:p-3.5">
          <div className="flex items-center gap-1.5 mb-1">
            <kpi.icon className={`w-3.5 h-3.5 ${kpi.color}`} />
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{kpi.label}</p>
          </div>
          <p className={`text-lg sm:text-xl font-mono-data font-bold ${kpi.color}`}>{kpi.value}</p>
        </div>
      ))}
    </div>

    {/* Equity Curve */}
    <div className="glass-card rounded-xl p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-foreground mb-3">Equity & Balance Curve</h3>
      <div className="h-[200px] sm:h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mockEquityCurve}>
            <defs>
              <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(145, 100%, 39%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(145, 100%, 39%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(213, 20%, 15%)" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(210, 13%, 54%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "hsl(210, 13%, 54%)" }} axisLine={false} tickLine={false} domain={["dataMin - 100", "dataMax + 100"]} />
            <Tooltip
              contentStyle={{ background: "hsl(213, 27%, 9%)", border: "1px solid hsl(213, 20%, 18%)", borderRadius: 8, fontSize: 11 }}
              labelStyle={{ color: "hsl(210, 20%, 90%)" }}
            />
            <Area type="monotone" dataKey="equity" stroke="hsl(145, 100%, 39%)" fill="url(#equityGrad)" strokeWidth={2} dot={false} name="Equity" />
            <Line type="monotone" dataKey="balance" stroke="hsl(210, 80%, 55%)" strokeWidth={1.5} dot={false} strokeDasharray="4 4" name="Balance" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

export default PerformanceDashboard;
