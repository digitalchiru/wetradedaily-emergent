/**
 * Dashboard - Bloomberg-Themed Trading Command Center
 * Central hub for WeTradeDaily platform
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu, Bell, TrendingUp, TrendingDown, Minus,
  LineChart, FlaskConical, Search, Layers, GraduationCap,
  BookOpen, ChevronRight, Wallet, RefreshCw, Activity, Zap
} from "lucide-react";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import dashboardService, { type DashboardData } from "@/services/dashboard";

// Icon mapping for dynamic icons
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LineChart, FlaskConical, Search, Layers, GraduationCap,
  TrendingUp, BookOpen, Activity
};

// Color mapping for feature cards
const colorMap: Record<string, string> = {
  "primary": "bg-primary/15 text-primary border-primary/30",
  "chart-green": "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  "chart-blue": "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "chart-purple": "bg-purple-500/15 text-purple-400 border-purple-500/30",
  "chart-orange": "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const dashboardData = await dashboardService.getDashboardData();
      setData(dashboardData);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number, symbol: string) => {
    if (symbol.includes("JPY")) return price.toFixed(2);
    if (symbol.includes("BTC")) return price.toLocaleString(undefined, { maximumFractionDigits: 0 });
    if (symbol.includes("SPX")) return price.toFixed(2);
    return price.toFixed(symbol.includes("XAU") ? 2 : 5);
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === "up") return <TrendingUp className="w-3 h-3 text-primary" />;
    if (trend === "down") return <TrendingDown className="w-3 h-3 text-loss" />;
    return <Minus className="w-3 h-3 text-muted-foreground" />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard-page">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />

      {/* Market Ticker Bar - Bloomberg Style */}
      <div className="bg-card/95 border-b border-border/30 overflow-hidden">
        <div className="flex animate-ticker">
          {[...(data?.market_tickers || []), ...(data?.market_tickers || [])].map((ticker, i) => (
            <div
              key={`${ticker.symbol}-${i}`}
              className="flex items-center gap-2 px-4 py-1.5 border-r border-border/20 shrink-0"
            >
              <span className="text-[10px] font-medium text-muted-foreground">{ticker.symbol}</span>
              <span className="text-xs font-mono font-semibold text-foreground">
                {formatPrice(ticker.price, ticker.symbol)}
              </span>
              <span className={`text-[10px] font-mono ${ticker.change_percent >= 0 ? "text-primary" : "text-loss"}`}>
                {ticker.change_percent >= 0 ? "+" : ""}{ticker.change_percent.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-muted/50 transition-colors"
              data-testid="sidebar-toggle"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-foreground">{data?.greeting}, Trader</h1>
              <p className="text-[10px] text-muted-foreground font-mono">
                {currentTime.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} · {currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadDashboard}
              className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
              data-testid="refresh-btn"
            >
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted/50 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-4 max-w-7xl mx-auto space-y-4">
        {/* Top Row: Account Summary + Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Account Card */}
          <div className="glass-card rounded-xl p-4 border border-border/30" data-testid="account-summary">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Trading Account</p>
                  <p className="text-[10px] text-muted-foreground">{data?.account_summary?.broker} · {data?.account_summary?.account_id}</p>
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
                {data?.account_summary?.account_type}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-secondary/30 rounded-lg p-2">
                <p className="text-[9px] uppercase text-muted-foreground">Balance</p>
                <p className="text-sm font-mono font-bold text-foreground">
                  ${data?.account_summary?.balance?.toLocaleString()}
                </p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-2">
                <p className="text-[9px] uppercase text-muted-foreground">Equity</p>
                <p className="text-sm font-mono font-bold text-primary">
                  ${data?.account_summary?.equity?.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {data?.quick_stats?.map((stat, i) => (
              <div
                key={i}
                className="glass-card rounded-xl p-3 border border-border/30"
                data-testid={`quick-stat-${i}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                  <TrendIcon trend={stat.trend} />
                </div>
                <p className={`text-lg font-mono font-bold ${
                  stat.trend === "up" ? "text-primary" : stat.trend === "down" ? "text-loss" : "text-foreground"
                }`}>
                  {stat.value}
                </p>
                {stat.change && (
                  <p className={`text-[10px] ${stat.trend === "up" ? "text-primary" : stat.trend === "down" ? "text-loss" : "text-muted-foreground"}`}>
                    {stat.change}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Middle Row: Mini Equity Chart + Feature Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Mini Performance Chart */}
          <div className="glass-card rounded-xl p-4 border border-border/30" data-testid="performance-chart">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-foreground">This Week</p>
              <span className="text-[10px] font-mono text-primary">{data?.performance_snapshot?.weekly_stats?.pnl}</span>
            </div>
            <div className="h-[80px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.performance_snapshot?.equity_curve || []}>
                  <defs>
                    <linearGradient id="miniGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" hide />
                  <YAxis hide domain={["dataMin - 50", "dataMax + 50"]} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 10 }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Equity"]}
                  />
                  <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" fill="url(#miniGradient)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-2 text-[9px] text-muted-foreground">
              <span>{data?.performance_snapshot?.weekly_stats?.winners}W / {data?.performance_snapshot?.weekly_stats?.losers}L</span>
              <span>{data?.performance_snapshot?.weekly_stats?.total_trades} trades</span>
            </div>
          </div>

          {/* Feature Quick Access Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data?.feature_cards?.slice(0, 3).map((card) => {
              const Icon = iconMap[card.icon] || Activity;
              const colorClass = colorMap[card.color] || colorMap.primary;
              return (
                <button
                  key={card.id}
                  onClick={() => navigate(card.path)}
                  className={`glass-card rounded-xl p-4 border text-left transition-all hover:scale-[1.02] hover:shadow-lg ${colorClass.split(" ")[2]}`}
                  data-testid={`feature-card-${card.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass.split(" ").slice(0, 2).join(" ")}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-0.5">{card.title}</h3>
                  <p className="text-[10px] text-muted-foreground mb-2">{card.description}</p>
                  {card.stats && (
                    <div className="flex gap-3">
                      {card.stats.map((stat, j) => (
                        <div key={j}>
                          <p className="text-xs font-mono font-bold text-foreground">{stat.value}</p>
                          <p className="text-[9px] text-muted-foreground">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: More Features + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* More Feature Cards */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-3">
            {data?.feature_cards?.slice(3).map((card) => {
              const Icon = iconMap[card.icon] || Activity;
              const colorClass = colorMap[card.color] || colorMap.primary;
              return (
                <button
                  key={card.id}
                  onClick={() => navigate(card.path)}
                  className={`glass-card rounded-xl p-3 border text-left transition-all hover:scale-[1.02] ${colorClass.split(" ")[2]}`}
                  data-testid={`feature-card-${card.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${colorClass.split(" ").slice(0, 2).join(" ")}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-semibold text-foreground truncate">{card.title}</h3>
                      <p className="text-[9px] text-muted-foreground truncate">{card.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                  {card.stats && (
                    <div className="flex gap-3 mt-2 ml-12">
                      {card.stats.map((stat, j) => (
                        <div key={j}>
                          <p className="text-xs font-mono font-bold text-foreground">{stat.value}</p>
                          <p className="text-[9px] text-muted-foreground">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Recent Activity */}
          <div className="glass-card rounded-xl p-4 border border-border/30" data-testid="recent-activity">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-foreground">Recent Activity</p>
              <Zap className="w-3.5 h-3.5 text-warn" />
            </div>
            <div className="space-y-2">
              {data?.recent_activity?.map((activity) => {
                const Icon = iconMap[activity.icon] || Activity;
                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors"
                  >
                    <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      activity.color === "primary" ? "bg-primary/15 text-primary" :
                      activity.color === "chart-blue" ? "bg-blue-500/15 text-blue-400" :
                      activity.color === "chart-orange" ? "bg-orange-500/15 text-orange-400" :
                      "bg-purple-500/15 text-purple-400"
                    }`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-foreground truncate">{activity.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{activity.description}</p>
                    </div>
                    <span className="text-[9px] text-muted-foreground shrink-0">{activity.time}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Ticker Animation Styles */}
      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 30s linear infinite;
        }
        .animate-ticker:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
