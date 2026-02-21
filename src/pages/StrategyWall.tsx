import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { algos } from "@/data/vaultAlgos";
import { AlgoCard } from "@/components/vault/AlgoCard";
import { RiskBadge } from "@/components/vault/RiskBadge";
import { Shield, TrendingUp, Lock, Zap, Layers, GitCompare, Award, ArrowRight, BarChart3, Download, RefreshCw, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import TickerBar from "@/components/trade-room/TickerBar";

type Tab = "vault" | "compare" | "licenses";

const mockLicenses = [
  {
    id: 1, algoName: "Liquidity Breakout Pro", mt5Id: "51234567", broker: "Exness",
    expiresAt: "2026-03-10", daysLeft: 9, status: "active" as const,
  },
  {
    id: 2, algoName: "Mean Reversion Alpha", mt5Id: "51234567", broker: "Exness",
    expiresAt: "2026-02-05", daysLeft: 0, status: "expired" as const,
  },
];

const stats = [
  { label: "Strategies", value: "5" },
  { label: "Avg Win Rate", value: "61%" },
  { label: "IB Verified", value: "100%" },
  { label: "License Days", value: "15" },
];

const StrategyWall = () => {
  const [activeTab, setActiveTab] = useState<Tab>("vault");

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "vault", label: "Vault", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "compare", label: "Compare", icon: <GitCompare className="w-3.5 h-3.5" /> },
    { id: "licenses", label: "Licenses", icon: <Award className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />

      {/* Tab navigation */}
      <div className="border-b border-border/50 bg-card/40 backdrop-blur-sm">
        <div className="container flex items-center gap-1 px-4 py-2">
          <Link to="/strategy-wall" className="flex items-center gap-1.5 mr-4">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-[9px]">S</span>
            </div>
            <span className="text-sm font-bold text-foreground">Strategy<span className="text-primary">Vault</span></span>
          </Link>
          <div className="flex items-center gap-0.5 ml-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-primary/15 text-primary shadow-[0_0_8px_hsl(145_100%_39%/0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === "vault" && <VaultTab />}
        {activeTab === "compare" && <CompareTab />}
        {activeTab === "licenses" && <LicensesTab />}
      </div>
    </div>
  );
};

/* ── Vault Tab ── */
const VaultTab = () => (
  <>
    <section className="gradient-mesh py-14 sm:py-20 text-center relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div className="container max-w-3xl px-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-6 shadow-[0_0_16px_hsl(145_100%_39%/0.15)]">
          <Lock className="w-3 h-3" />
          IB-Verified Access Only
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4 leading-tight">
          Strategy <span className="text-gradient-primary">Vault</span>
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-8">
          Professional MT5 algorithms with transparent metrics, account-bound licensing, and zero custody. No capital handling. No exaggerated claims.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-muted-foreground mb-10">
          <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-gain" /> No Custody</span>
          <span className="w-px h-4 bg-border hidden sm:block" />
          <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-primary" /> Verified Metrics</span>
          <span className="w-px h-4 bg-border hidden sm:block" />
          <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-warn" /> 15-Day License</span>
          <span className="w-px h-4 bg-border hidden sm:block" />
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-primary" /> MT5 Native</span>
        </div>
        <div className="glass-card rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-xl sm:text-2xl font-bold font-mono-data text-primary">{s.value}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="container px-4 py-10 sm:py-14">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold">Available Strategies</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Click any card to view full metrics & request access</p>
        </div>
        <span className="text-xs font-mono-data text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full">
          {algos.length} active
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {algos.map((algo, i) => (
          <AlgoCard key={algo.id} algo={algo} index={i} />
        ))}
      </div>
    </section>

    <section className="container px-4 pb-12">
      <div className="glass-card rounded-xl p-4 sm:p-5 text-center border-warn/20">
        <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          <strong className="text-warn">Risk Disclaimer:</strong>{" "}
          Past performance does not guarantee future results. Algorithmic trading involves significant risk. Only trade with capital you can afford to lose.
        </p>
      </div>
    </section>
  </>
);

/* ── Compare Tab ── */
const CompareTab = () => (
  <div className="container max-w-5xl py-6 sm:py-8 px-4">
    <div className="flex items-start gap-3 mb-8">
      <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
        <GitCompare className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Compare Strategies</h1>
        <p className="text-sm text-muted-foreground mt-1">Side-by-side comparison of all available algorithms.</p>
      </div>
    </div>

    {/* Desktop Table */}
    <div className="glass-card rounded-xl overflow-hidden hidden sm:block">
      <div className="px-4 py-3 border-b border-border/50 bg-muted/30 flex items-center gap-2">
        <span className="text-xs font-semibold text-foreground">All Strategies</span>
        <span className="text-[10px] font-mono-data text-primary bg-primary/10 px-2 py-0.5 rounded-full">{algos.length}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/40">
              <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3 font-medium">Algorithm</th>
              <th className="text-center text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">Risk</th>
              <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">
                <span className="flex items-center justify-end gap-1"><TrendingUp className="w-3 h-3 text-gain" /> Return</span>
              </th>
              <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">
                <span className="flex items-center justify-end gap-1"><Shield className="w-3 h-3 text-loss" /> Max DD</span>
              </th>
              <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">Win Rate</th>
              <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">
                <span className="flex items-center justify-end gap-1"><BarChart3 className="w-3 h-3 text-primary" /> Sharpe</span>
              </th>
              <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">Avg RR</th>
              <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-3 py-3 font-medium">Min Capital</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {algos.map((algo) => (
              <tr key={algo.id} className="border-b border-border/25 hover:bg-accent/40 transition-colors group">
                <td className="px-4 py-3.5">
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors text-sm">{algo.name}</p>
                  <p className="text-[10px] text-muted-foreground">{algo.type}</p>
                </td>
                <td className="px-3 py-3.5 text-center"><RiskBadge risk={algo.risk} /></td>
                <td className="px-3 py-3.5 text-right"><span className="font-mono-data text-sm text-gain font-semibold">+{algo.metrics.return30d}%</span></td>
                <td className="px-3 py-3.5 text-right"><span className="font-mono-data text-sm text-loss">{algo.metrics.maxDrawdown}%</span></td>
                <td className="px-3 py-3.5 text-right">
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono-data text-sm">{algo.metrics.winRate}%</span>
                    <div className="w-16 metric-bar">
                      <div className="metric-bar-fill bg-primary" style={{ width: `${algo.metrics.winRate}%`, opacity: 0.6 }} />
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-right font-mono-data text-sm">{algo.metrics.sharpeRatio}</td>
                <td className="px-3 py-3.5 text-right font-mono-data text-sm text-muted-foreground">{algo.metrics.avgRR}</td>
                <td className="px-3 py-3.5 text-right font-mono-data text-sm text-muted-foreground">₹{(algo.minCapital / 1000).toFixed(0)}k</td>
                <td className="px-3 py-3.5">
                  <Link to={`/strategy-wall/${algo.id}`} className="inline-flex items-center gap-1 text-[11px] text-primary opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                    View <ArrowRight className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Mobile Cards */}
    <div className="flex flex-col gap-3 sm:hidden">
      {algos.map((algo) => (
        <Link key={algo.id} to={`/strategy-wall/${algo.id}`} className="glass-card-hover rounded-xl p-4 block">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{algo.name}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{algo.type}</p>
            </div>
            <RiskBadge risk={algo.risk} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <MobileMetric label="Return" value={`+${algo.metrics.return30d}%`} valueClass="text-gain" />
            <MobileMetric label="Max DD" value={`${algo.metrics.maxDrawdown}%`} valueClass="text-loss" />
            <MobileMetric label="Win Rate" value={`${algo.metrics.winRate}%`} />
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/40">
            <span className="text-xs text-muted-foreground font-mono-data">₹{(algo.minCapital / 1000).toFixed(0)}k min</span>
            <span className="text-xs text-primary flex items-center gap-1">View <ArrowRight className="w-3 h-3" /></span>
          </div>
        </Link>
      ))}
    </div>

    <div className="glass-card rounded-xl p-4 mt-6 text-center border-warn/20">
      <p className="text-xs text-muted-foreground">Past performance does not guarantee future results. All data is from historical backtesting and live tracking.</p>
    </div>
  </div>
);

/* ── Licenses Tab ── */
const LicensesTab = () => (
  <div className="container max-w-3xl py-6 sm:py-8 px-4">
    <div className="flex items-start gap-3 mb-8">
      <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
        <Shield className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">My Licenses</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your active strategy licenses and renewals.</p>
      </div>
    </div>

    <div className="space-y-3">
      {mockLicenses.map((license) => {
        const isActive = license.status === "active";
        return (
          <div key={license.id} className={`glass-card rounded-xl p-4 sm:p-5 relative overflow-hidden ${isActive ? "border-gain/20" : "border-loss/15"}`}>
            <div className={`absolute top-0 left-0 right-0 h-px ${isActive ? "bg-gradient-to-r from-transparent via-gain/40 to-transparent" : "bg-gradient-to-r from-transparent via-loss/30 to-transparent"}`} />
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isActive ? "bg-gain/10 border border-gain/20" : "bg-loss/10 border border-loss/20"}`}>
                {isActive ? <CheckCircle2 className="w-5 h-5 text-gain" /> : <XCircle className="w-5 h-5 text-loss" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h3 className="text-sm font-semibold text-foreground">{license.algoName}</h3>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${isActive ? "bg-gain/10 text-gain border border-gain/20" : "bg-loss/10 text-loss border border-loss/20"}`}>
                    {isActive ? "Active" : "Expired"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="font-mono-data bg-secondary px-1.5 py-0.5 rounded text-foreground/80">{license.mt5Id}</span>
                  <span>{license.broker}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {isActive ? `${license.daysLeft}d left · ${license.expiresAt}` : `Expired ${license.expiresAt}`}
                  </span>
                </div>
                {isActive && (
                  <div className="mt-2.5">
                    <div className="metric-bar w-full max-w-xs">
                      <div className="metric-bar-fill bg-gain" style={{ width: `${(license.daysLeft / 15) * 100}%`, opacity: 0.7 }} />
                    </div>
                    <p className="text-[9px] text-muted-foreground mt-1">{license.daysLeft}/15 days remaining</p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                {isActive ? (
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs border-gain/30 hover:border-gain/60 hover:text-gain touch-target">
                    <Download className="w-3.5 h-3.5" /> Download EA
                  </Button>
                ) : (
                  <Button size="sm" className="gap-1.5 text-xs shadow-[0_0_12px_hsl(145_100%_39%/0.2)] touch-target">
                    <RefreshCw className="w-3.5 h-3.5" /> Renew License
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>

    <div className="glass-card rounded-xl p-4 mt-6 border-primary/15">
      <p className="text-xs text-muted-foreground leading-relaxed">
        <strong className="text-foreground">License Policy:</strong> Each license is bound to a single MT5 account ID and expires after 15 days. Renewal requires re-verification through the IB system.
      </p>
    </div>
  </div>
);

const MobileMetric = ({ label, value, valueClass = "text-foreground" }: { label: string; value: string; valueClass?: string }) => (
  <div className="bg-muted/40 rounded-lg p-2 text-center border border-border/30">
    <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
    <p className={`text-xs font-mono-data font-bold ${valueClass}`}>{value}</p>
  </div>
);

export default StrategyWall;
