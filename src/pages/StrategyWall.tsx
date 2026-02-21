import { algos } from "@/data/vaultAlgos";
import { AlgoCard } from "@/components/vault/AlgoCard";
import { Shield, TrendingUp, Lock, Zap } from "lucide-react";
import TickerBar from "@/components/trade-room/TickerBar";

const stats = [
  { label: "Strategies", value: "5" },
  { label: "Avg Win Rate", value: "61%" },
  { label: "IB Verified", value: "100%" },
  { label: "License Days", value: "15" },
];

const StrategyWall = () => {
  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />
      <div className="flex-1 overflow-y-auto">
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
      </div>
    </div>
  );
};

export default StrategyWall;
