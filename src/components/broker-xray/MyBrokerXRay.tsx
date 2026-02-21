import { useState, useEffect } from "react";
import {
  Shield, RefreshCw, AlertTriangle, TrendingDown,
  Activity, BarChart2, Zap, ChevronRight, CheckCircle
} from "lucide-react";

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

// ─── Broker list for connection ──────────────────────────────────────────────
const BROKERS = ["IC Markets", "Exness", "XM", "Pepperstone", "FXTM", "HotForex", "FxPro", "IG Markets", "Zerodha", "Other"];

// ─── Dashboard ──────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 60); return () => clearTimeout(t); }, []);

  const months = Object.entries(stats.monthly);

  return (
    <div className={`space-y-4 pb-24 lg:pb-6 transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}>

      {/* Header bar */}
      <div className="glass-card p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-foreground">MyBroker X-Ray</h2>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Your complete trading activity & broker cost audit in one place.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 bg-primary/15 text-primary">
            <Activity className="w-3 h-3" />
            MT5 · Connected
          </div>
          <span className="text-[10px] text-muted-foreground">Last synced: {new Date().toLocaleDateString()}</span>
        </div>
      </div>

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

// ─── Connection Form (inline, no popup) ──────────────────────────────────────

const ConnectionForm = ({ onConnect }: { onConnect: () => void }) => {
  const [broker, setBroker] = useState("");
  const [accountId, setAccountId] = useState("");
  const [investorPassword, setInvestorPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = broker && accountId.trim().length >= 4 && investorPassword.trim().length >= 4;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onConnect(); }, 1400);
  };

  const inputClass = "w-full h-10 rounded-lg border border-border bg-secondary/50 text-foreground text-sm px-3 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all";

  return (
    <div className="flex items-center justify-center min-h-[65vh] animate-fade-in px-4">
      <div className="glass-card p-6 sm:p-8 max-w-md w-full">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-foreground">Connect Your MT5 Account</h2>
            <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
              Link your broker to access your personal trading audit dashboard.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Broker */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Broker Name</label>
            <select
              value={broker}
              onChange={e => setBroker(e.target.value)}
              className={inputClass}
            >
              <option value="">Select your broker</option>
              {BROKERS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {/* Account ID */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">MT5 Account ID</label>
            <input
              type="text"
              placeholder="e.g. 51234567"
              value={accountId}
              onChange={e => setAccountId(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Investor Password */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Investor Password</label>
            <input
              type="password"
              placeholder="Your MT5 investor (read-only) password"
              value={investorPassword}
              onChange={e => setInvestorPassword(e.target.value)}
              className={inputClass}
            />
            <p className="text-[10px] text-muted-foreground mt-1.5">
              This is the read-only password from your MT5 terminal. It allows viewing trades without placing orders.
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit || loading}
          className="w-full mt-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Connecting…</>
          ) : (
            <><ChevronRight className="w-4 h-4" /> Connect Broker</>
          )}
        </button>

        <p className="text-center text-[10px] text-muted-foreground mt-3">
          Demo mode — any details grant access to the prototype dashboard
        </p>
      </div>
    </div>
  );
};

// ─── Main Component ─────────────────────────────────────────────────────────

const MyBrokerXRay = () => {
  const [connected, setConnected] = useState(false);

  if (!connected) {
    return <ConnectionForm onConnect={() => setConnected(true)} />;
  }

  return <Dashboard />;
};

export default MyBrokerXRay;
