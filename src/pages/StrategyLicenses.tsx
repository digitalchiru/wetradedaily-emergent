import { Button } from "@/components/ui/button";
import { Download, RefreshCw, Clock, Shield, CheckCircle2, XCircle } from "lucide-react";
import TickerBar from "@/components/trade-room/TickerBar";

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

const StrategyLicenses = () => {
  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />
      <div className="flex-1 overflow-y-auto">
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
      </div>
    </div>
  );
};

export default StrategyLicenses;
