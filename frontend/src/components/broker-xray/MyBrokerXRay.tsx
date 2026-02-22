import { useState, useEffect } from "react";
import {
  Shield, RefreshCw, AlertTriangle, TrendingDown,
  Activity, BarChart2, Zap, ChevronRight, CheckCircle,
  Link2, ExternalLink, HelpCircle, Server, Lock
} from "lucide-react";
import brokerXrayService, { Broker, TradingStats, MT5ConnectionResponse } from "@/services/brokerXray";

// ─── Demo data (simulates parsed MT5 data) ──────────────────────────────────
const DEMO_TRADES = Array.from({ length: 120 }, (_, i) => {
  const symbols = ["EURUSD", "XAUUSD", "GBPJPY", "BTCUSD", "USDJPY", "NIFTY"];
  const symbol = symbols[i % symbols.length];
  const open = new Date(2024, Math.floor(i / 10), (i % 28) + 1, 9 + (i % 8));
  const holdMins = 5 + Math.floor(Math.random() * 120);
  const close = new Date(open.getTime() + holdMins * 60000);
  const lot = +(0.1 + Math.random() * 0.9).toFixed(2);
  const profit = +(Math.random() > 0.45 ? Math.random() * 400 : -(Math.random() * 350)).toFixed(2);
  const commission = +(lot * 3.5).toFixed(2);
  const swap = i % 5 === 0 ? +(Math.random() * -8).toFixed(2) : 0;
  return { symbol, open_time: open, close_time: close, lot, profit, commission, swap };
});

function buildStats(trades: typeof DEMO_TRADES) {
  const wins = trades.filter(t => t.profit > 0);
  const losses = trades.filter(t => t.profit <= 0);
  const grossProfit = wins.reduce((s, t) => s + t.profit, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.profit, 0));
  const netProfit = trades.reduce((s, t) => s + t.profit, 0);
  const totalComm = trades.reduce((s, t) => s + t.commission, 0);
  const totalSwap = Math.abs(trades.reduce((s, t) => s + t.swap, 0));
  const totalBroker = totalComm + totalSwap;
  const chargesPct = netProfit > 0 ? (totalBroker / netProfit) * 100 : (totalBroker / grossProfit) * 100;

  const monthly: Record<string, { trades: number; profit: number; broker: number }> = {};
  trades.forEach(t => {
    const key = t.open_time.toLocaleString("default", { month: "short", year: "2-digit" });
    if (!monthly[key]) monthly[key] = { trades: 0, profit: 0, broker: 0 };
    monthly[key].trades++;
    monthly[key].profit += t.profit;
    monthly[key].broker += t.commission + Math.abs(t.swap);
  });

  const dayCounts: Record<string, number> = {};
  trades.forEach(t => {
    const d = t.open_time.toDateString();
    dayCounts[d] = (dayCounts[d] || 0) + 1;
  });
  const mostActiveDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
  const symbolCounts: Record<string, number> = {};
  trades.forEach(t => { symbolCounts[t.symbol] = (symbolCounts[t.symbol] || 0) + 1; });
  const mostTraded = Object.entries(symbolCounts).sort((a, b) => b[1] - a[1])[0];
  const totalLots = +trades.reduce((s, t) => s + t.lot, 0).toFixed(2);
  const avgLot = +(totalLots / trades.length).toFixed(2);
  const maxLot = Math.max(...trades.map(t => t.lot));
  const uniqueDays = Object.keys(dayCounts).length;
  const avgPerDay = +(trades.length / uniqueDays).toFixed(1);

  let maxWin = 0, maxLoss = 0, curW = 0, curL = 0;
  trades.forEach(t => {
    if (t.profit > 0) { curW++; curL = 0; maxWin = Math.max(maxWin, curW); }
    else { curL++; curW = 0; maxLoss = Math.max(maxLoss, curL); }
  });
  const avgHold = (trades.reduce((s, t) => s + (t.close_time.getTime() - t.open_time.getTime()), 0) / trades.length / 60000);
  const avgHoldWin = (wins.reduce((s, t) => s + (t.close_time.getTime() - t.open_time.getTime()), 0) / (wins.length || 1) / 60000);
  const avgHoldLoss = (losses.reduce((s, t) => s + (t.close_time.getTime() - t.open_time.getTime()), 0) / (losses.length || 1) / 60000);

  const alerts: string[] = [];
  if (chargesPct > 30) alerts.push(`Broker charges are ${chargesPct.toFixed(1)}% of profit — above 30% threshold.`);
  if (maxLoss >= 5) alerts.push(`${maxLoss} consecutive losses detected in your history.`);
  if (mostTraded[1] / trades.length > 0.6) alerts.push(`${mostTraded[0]} dominates ${((mostTraded[1] / trades.length) * 100).toFixed(0)}% of your trades.`);

  return {
    total: trades.length, wins: wins.length, losses: losses.length,
    winRate: +((wins.length / trades.length) * 100).toFixed(1),
    netProfit: +netProfit.toFixed(2), grossProfit: +grossProfit.toFixed(2), grossLoss: +grossLoss.toFixed(2),
    largestWin: +Math.max(...wins.map(t => t.profit), 0).toFixed(2),
    largestLoss: +Math.abs(Math.min(...losses.map(t => t.profit), 0)).toFixed(2),
    totalComm: +totalComm.toFixed(2), totalSwap: +totalSwap.toFixed(2), totalBroker: +totalBroker.toFixed(2),
    chargesPct: +chargesPct.toFixed(1),
    monthly, mostActiveDay, mostTraded, totalLots, avgLot, maxLot, avgPerDay,
    maxWin, maxLoss,
    avgHold: +avgHold.toFixed(0), avgHoldWin: +avgHoldWin.toFixed(0), avgHoldLoss: +avgHoldLoss.toFixed(0),
    holdWarning: avgHoldLoss > avgHoldWin,
    alerts,
  };
}

const stats = buildStats(DEMO_TRADES);

function fmtMin(m: number) {
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

// ─── Sub-components ─────────────────────────────────────────────────────────

const StatCard = ({ label, value, sub, highlight }: { label: string; value: string | number; sub?: string; highlight?: "green" | "red" | "yellow" }) => {
  const color = highlight === "green" ? "text-primary" : highlight === "red" ? "text-destructive" : highlight === "yellow" ? "text-chart-yellow" : "text-foreground";
  return (
    <div className="bg-secondary/40 border border-border/60 rounded-xl p-3 sm:p-4 animate-fade-in">
      <p className="text-[10px] sm:text-xs text-muted-foreground mb-1 leading-tight">{label}</p>
      <p className={`text-sm sm:text-base font-bold ${color}`}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
};

const SectionTitle = ({ icon: Icon, title }: { icon: React.ElementType; title: string }) => (
  <div className="flex items-center gap-2 mb-3">
    <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
      <Icon className="w-3.5 h-3.5 text-primary" />
    </div>
    <h3 className="text-sm sm:text-base font-bold text-foreground">{title}</h3>
  </div>
);

// ─── Dashboard ──────────────────────────────────────────────────────────────
const Dashboard = ({ connectionInfo }: { connectionInfo: MT5ConnectionResponse }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 60); return () => clearTimeout(t); }, []);

  const months = Object.entries(stats.monthly);

  return (
    <div className={`space-y-4 pb-24 lg:pb-6 transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}>

      {/* Header bar */}
      <div className="glass-card p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-foreground">My Broker X-Ray</h2>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Your complete trading activity & broker cost audit in one place.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 bg-primary/15 text-primary">
            <Activity className="w-3 h-3" />
            {connectionInfo.account_info?.server || "MT5"} · Connected
          </div>
          <span className="text-[10px] text-muted-foreground">Account: {connectionInfo.account_info?.login}</span>
        </div>
      </div>

      {/* Demo Mode Banner */}
      <div className="bg-chart-yellow/10 border border-chart-yellow/30 rounded-xl p-3 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-chart-yellow">Demo Mode Active</p>
          <p className="text-[10px] text-muted-foreground">Showing simulated trading data. Connect with real credentials to see your actual performance.</p>
        </div>
      </div>

      {/* Account Summary */}
      {connectionInfo.account_info && (
        <div className="glass-card p-3 sm:p-4 animate-fade-in">
          <SectionTitle icon={Shield} title="Account Summary" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <StatCard label="Balance" value={`$${connectionInfo.account_info.balance.toLocaleString()}`} highlight="green" />
            <StatCard label="Equity" value={`$${connectionInfo.account_info.equity.toLocaleString()}`} />
            <StatCard label="Free Margin" value={`$${connectionInfo.account_info.free_margin.toLocaleString()}`} />
            <StatCard label="Profit" value={`$${connectionInfo.account_info.profit.toLocaleString()}`} highlight={connectionInfo.account_info.profit >= 0 ? "green" : "red"} />
          </div>
        </div>
      )}

      {/* Trading Summary */}
      <div className="glass-card p-3 sm:p-4 animate-fade-in">
        <SectionTitle icon={BarChart2} title="Trading Summary" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <StatCard label="Total Trades" value={stats.total} />
          <StatCard label="Winning Trades" value={stats.wins} highlight="green" />
          <StatCard label="Losing Trades" value={stats.losses} highlight="red" />
          <StatCard label="Win Rate" value={`${stats.winRate}%`} highlight={stats.winRate >= 50 ? "green" : "yellow"} />
          <StatCard label="Net Profit / Loss" value={`$${stats.netProfit.toLocaleString()}`} highlight={stats.netProfit >= 0 ? "green" : "red"} />
          <StatCard label="Gross Profit" value={`$${stats.grossProfit.toLocaleString()}`} highlight="green" />
          <StatCard label="Gross Loss" value={`$${stats.grossLoss.toLocaleString()}`} highlight="red" />
          <StatCard label="Largest Win" value={`$${stats.largestWin}`} highlight="green" />
          <StatCard label="Largest Loss" value={`$${stats.largestLoss}`} highlight="red" />
        </div>
      </div>

      {/* Broker Charges */}
      <div className="glass-card p-3 sm:p-4 animate-fade-in" style={{ animationDelay: "80ms" }}>
        <SectionTitle icon={Shield} title="Broker Charges Summary" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <StatCard label="Total Commission" value={`$${stats.totalComm}`} highlight="yellow" />
          <StatCard label="Total Swap" value={`$${stats.totalSwap}`} highlight="yellow" />
          <StatCard label="Total Broker Charges" value={`$${stats.totalBroker}`} highlight="red" />
          <div className={`rounded-xl p-3 sm:p-4 border animate-fade-in ${stats.chargesPct > 30 ? "bg-destructive/10 border-destructive/30" : "bg-primary/5 border-primary/20"}`}>
            <p className="text-[10px] sm:text-xs text-muted-foreground mb-1">Charges as % of {stats.netProfit > 0 ? "Net Profit" : "Gross Profit"}</p>
            <p className={`text-sm sm:text-base font-bold ${stats.chargesPct > 30 ? "text-destructive" : "text-chart-yellow"}`}>{stats.chargesPct}%</p>
          </div>
        </div>
      </div>

      {/* Monthly Leakage Tracker */}
      <div className="glass-card p-3 sm:p-4 animate-fade-in" style={{ animationDelay: "120ms" }}>
        <SectionTitle icon={TrendingDown} title="Monthly Leakage Tracker" />
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-xs min-w-[420px]">
            <thead>
              <tr className="text-[10px] text-muted-foreground">
                <th className="text-left pb-2 font-semibold">Month</th>
                <th className="text-right pb-2 font-semibold">Trades</th>
                <th className="text-right pb-2 font-semibold">Net P/L</th>
                <th className="text-right pb-2 font-semibold">Broker Cost</th>
                <th className="text-right pb-2 font-semibold">Cost %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {months.map(([month, d]) => {
                const pct = d.profit > 0 ? +((d.broker / d.profit) * 100).toFixed(1) : null;
                const isHigh = pct !== null && pct > 25;
                return (
                  <tr key={month} className={`${isHigh ? "bg-destructive/5" : ""} transition-colors`}>
                    <td className="py-2 font-semibold text-foreground">{month}</td>
                    <td className="py-2 text-right text-muted-foreground">{d.trades}</td>
                    <td className={`py-2 text-right font-semibold ${d.profit >= 0 ? "text-primary" : "text-destructive"}`}>
                      {d.profit >= 0 ? "+" : ""}${d.profit.toFixed(0)}
                    </td>
                    <td className="py-2 text-right text-chart-yellow">${d.broker.toFixed(0)}</td>
                    <td className="py-2 text-right">
                      {pct !== null ? (
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${isHigh ? "bg-destructive/15 text-destructive" : "text-muted-foreground"}`}>
                          {pct}%{isHigh ? " ⚠" : ""}
                        </span>
                      ) : <span className="text-muted-foreground text-[10px]">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-muted-foreground mt-2">Months where broker charges exceed 25% of profit are highlighted.</p>
      </div>

      {/* Trading Activity */}
      <div className="glass-card p-3 sm:p-4 animate-fade-in" style={{ animationDelay: "160ms" }}>
        <SectionTitle icon={Activity} title="Trading Activity" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <StatCard label="Avg Trades / Day" value={stats.avgPerDay} />
          <StatCard label="Most Active Day" value={stats.mostActiveDay[1]} sub={`${stats.mostActiveDay[0].slice(0, 10)}`} />
          <StatCard label="Most Traded" value={stats.mostTraded[0]} sub={`${stats.mostTraded[1]} trades`} />
          <StatCard label="Total Lots" value={stats.totalLots} />
          <StatCard label="Avg Lot Size" value={stats.avgLot} />
          <StatCard label="Largest Lot" value={stats.maxLot} highlight="yellow" />
        </div>
      </div>

      {/* Behavior Snapshot */}
      <div className="glass-card p-3 sm:p-4 animate-fade-in" style={{ animationDelay: "200ms" }}>
        <SectionTitle icon={Zap} title="Behavior Snapshot" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-3">
          <StatCard label="Max Win Streak" value={`${stats.maxWin} trades`} highlight="green" />
          <StatCard label="Max Loss Streak" value={`${stats.maxLoss} trades`} highlight="red" />
          <StatCard label="Avg Holding Time" value={fmtMin(stats.avgHold)} />
          <StatCard label="Hold Time – Winners" value={fmtMin(stats.avgHoldWin)} highlight="green" />
          <StatCard label="Hold Time – Losers" value={fmtMin(stats.avgHoldLoss)} highlight={stats.holdWarning ? "red" : undefined} />
        </div>
        {stats.holdWarning && (
          <div className="flex items-start gap-2.5 bg-destructive/8 border border-destructive/20 rounded-xl p-3 text-xs text-foreground/90 animate-fade-in">
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <span>You hold losing trades longer than winning trades. Average loser held for <strong>{fmtMin(stats.avgHoldLoss)}</strong> vs <strong>{fmtMin(stats.avgHoldWin)}</strong> for winners.</span>
          </div>
        )}
      </div>

      {/* Alerts */}
      {stats.alerts.length > 0 && (
        <div className="glass-card p-3 sm:p-4 animate-fade-in" style={{ animationDelay: "240ms" }}>
          <SectionTitle icon={AlertTriangle} title="Simple Alerts" />
          <div className="space-y-2">
            {stats.alerts.map((alert, i) => (
              <div key={i} className="flex items-start gap-2.5 bg-chart-yellow/5 border border-chart-yellow/20 rounded-xl p-3">
                <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-foreground/90">{alert}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Connection Form ─────────────────────────────────────────────────────────

const ConnectionForm = ({ onConnect }: { onConnect: (response: MT5ConnectionResponse) => void }) => {
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBroker, setSelectedBroker] = useState<Broker | null>(null);
  const [selectedServer, setSelectedServer] = useState("");
  const [accountId, setAccountId] = useState("");
  const [investorPassword, setInvestorPassword] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        const response = await brokerXrayService.getSuggestedBrokers({ page_size: 50 });
        // Filter to only MT5/MT4 supported brokers
        const mt5Brokers = response.brokers.filter(b => b.mt5_servers.length > 0 || b.mt4_servers.length > 0);
        setBrokers(mt5Brokers);
      } catch (err) {
        console.error("Failed to fetch brokers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBrokers();
  }, []);

  const allServers = selectedBroker 
    ? [...selectedBroker.mt5_servers, ...selectedBroker.mt4_servers] 
    : [];

  const canSubmit = selectedBroker && selectedServer && accountId.trim().length >= 4 && investorPassword.trim().length >= 4;

  const handleSubmit = async () => {
    if (!canSubmit || !selectedBroker) return;
    setConnecting(true);
    setError(null);

    try {
      const response = await brokerXrayService.connectMT5Account({
        broker_name: selectedBroker.name,
        server: selectedServer,
        account_id: accountId,
        investor_password: investorPassword,
      });

      if (response.success) {
        onConnect(response);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError("Connection failed. Please check your credentials and try again.");
    } finally {
      setConnecting(false);
    }
  };

  const inputClass = "w-full h-11 rounded-xl border border-border bg-secondary/50 text-foreground text-sm px-4 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all";
  const selectClass = "w-full h-11 rounded-xl border border-border bg-secondary/50 text-foreground text-sm px-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[65vh] animate-fade-in">
        <div className="glass-card p-8 text-center">
          <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading brokers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[65vh] animate-fade-in px-4 py-6">
      <div className="glass-card p-6 sm:p-8 max-w-lg w-full">
        {/* Header */}
        <div className="flex items-start gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
            <Link2 className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-foreground">Connect Your Trading Account</h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1">
              Link your MT5/MT4 broker account to analyze your trading performance and costs.
            </p>
          </div>
        </div>

        {/* Help Section */}
        <button
          onClick={() => setShowHelp(!showHelp)}
          className="w-full mb-4 flex items-center justify-between bg-chart-blue/5 border border-chart-blue/20 rounded-xl p-3 text-left hover:bg-chart-blue/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-chart-blue" />
            <span className="text-xs font-medium text-chart-blue">How does this work?</span>
          </div>
          <ChevronRight className={`w-4 h-4 text-chart-blue transition-transform ${showHelp ? "rotate-90" : ""}`} />
        </button>

        {showHelp && (
          <div className="mb-5 bg-secondary/30 border border-border/50 rounded-xl p-4 space-y-3 animate-fade-in">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground">Read-Only Access</p>
                <p className="text-[10px] text-muted-foreground">We use your investor password which only allows viewing — no trading actions can be performed.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Server className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground">Where to find credentials</p>
                <p className="text-[10px] text-muted-foreground">Open MT5/MT4 → File → Login → Your login ID and investor password are shown there.</p>
              </div>
            </div>
            <a 
              href="https://www.mql5.com/en/articles/280" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[10px] text-primary hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              Learn more about investor passwords
            </a>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 flex items-start gap-2.5 bg-destructive/10 border border-destructive/30 rounded-xl p-3 animate-fade-in">
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {/* Broker Selection */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-2">Select Broker</label>
            <select
              value={selectedBroker?.id || ""}
              onChange={(e) => {
                const broker = brokers.find(b => b.id === e.target.value);
                setSelectedBroker(broker || null);
                setSelectedServer("");
              }}
              className={selectClass}
              data-testid="broker-select"
            >
              <option value="">Choose your broker</option>
              {brokers.map(broker => (
                <option key={broker.id} value={broker.id}>
                  {broker.name} ({broker.mt5_servers.length > 0 ? "MT5" : "MT4"})
                </option>
              ))}
            </select>
          </div>

          {/* Server Selection */}
          {selectedBroker && (
            <div className="animate-fade-in">
              <label className="block text-xs font-semibold text-foreground mb-2">Select Server</label>
              <select
                value={selectedServer}
                onChange={(e) => setSelectedServer(e.target.value)}
                className={selectClass}
                data-testid="server-select"
              >
                <option value="">Choose server</option>
                {selectedBroker.mt5_servers.map(server => (
                  <option key={server} value={server}>{server} (MT5)</option>
                ))}
                {selectedBroker.mt4_servers.map(server => (
                  <option key={server} value={server}>{server} (MT4)</option>
                ))}
              </select>
              {allServers.length === 0 && (
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  This broker doesn't have MT5/MT4 servers configured yet.
                </p>
              )}
            </div>
          )}

          {/* Account ID */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-2">Account ID / Login</label>
            <input
              type="text"
              placeholder="e.g. 51234567"
              value={accountId}
              onChange={e => setAccountId(e.target.value)}
              className={inputClass}
              data-testid="account-id-input"
            />
          </div>

          {/* Investor Password */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-2">Investor Password</label>
            <input
              type="password"
              placeholder="Your read-only investor password"
              value={investorPassword}
              onChange={e => setInvestorPassword(e.target.value)}
              className={inputClass}
              data-testid="investor-password-input"
            />
            <p className="text-[10px] text-muted-foreground mt-1.5">
              This is the read-only password. It cannot place trades — only view your account.
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || connecting}
          className="w-full mt-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          data-testid="connect-broker-btn"
        >
          {connecting ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Connecting...</>
          ) : (
            <><Link2 className="w-4 h-4" /> Connect Account</>
          )}
        </button>

        {/* Demo Mode Note */}
        <div className="mt-4 p-3 bg-secondary/30 border border-border/50 rounded-xl">
          <p className="text-[10px] text-center text-muted-foreground">
            <span className="text-chart-yellow font-semibold">Demo Mode:</span> Any valid-looking credentials will connect you to the demo dashboard. Real MT5 integration requires MetaApi setup.
          </p>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ─────────────────────────────────────────────────────────

const MyBrokerXRay = () => {
  const [connectionInfo, setConnectionInfo] = useState<MT5ConnectionResponse | null>(null);

  if (!connectionInfo) {
    return <ConnectionForm onConnect={setConnectionInfo} />;
  }

  return <Dashboard connectionInfo={connectionInfo} />;
};

export default MyBrokerXRay;
