import { algos } from "@/data/vaultAlgos";
import { RiskBadge } from "@/components/vault/RiskBadge";
import { Link } from "react-router-dom";
import { TrendingUp, Shield, BarChart3, ArrowRight, GitCompare } from "lucide-react";
import TickerBar from "@/components/trade-room/TickerBar";

const StrategyCompare = () => {
  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />
      <div className="flex-1 overflow-y-auto">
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
      </div>
    </div>
  );
};

const MobileMetric = ({ label, value, valueClass = "text-foreground" }: { label: string; value: string; valueClass?: string }) => (
  <div className="bg-muted/40 rounded-lg p-2 text-center border border-border/30">
    <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
    <p className={`text-xs font-mono-data font-bold ${valueClass}`}>{value}</p>
  </div>
);

export default StrategyCompare;
