import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Shield, TrendingUp, Lock, Zap, Layers, GitCompare, Award, ArrowRight, 
  BarChart3, Download, RefreshCw, Clock, CheckCircle2, XCircle, AlertTriangle,
  Cpu, Target, Activity, ChevronRight, ExternalLink, Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import TickerBar from "@/components/trade-room/TickerBar";
import { strategyVaultService, Strategy, License, VaultStats } from "@/services/strategyVault";
import { EnhancedRequestAccessModal } from "@/components/vault/EnhancedRequestAccessModal";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { cn } from "@/lib/utils";

type Tab = "vault" | "compare" | "licenses";

// ─── Animated Grid Background ────────────────────────────────────────────────

const AnimatedGridBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {/* Grid pattern */}
    <div 
      className="absolute inset-0 opacity-[0.03]"
      style={{
        backgroundImage: `
          linear-gradient(rgba(34, 197, 94, 0.3) 1px, transparent 1px),
          linear-gradient(90deg, rgba(34, 197, 94, 0.3) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
      }}
    />
    {/* Animated glow spots */}
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
  </div>
);

// ─── Risk Badge ──────────────────────────────────────────────────────────────

const RiskBadge = ({ risk }: { risk: string }) => {
  const colors = {
    Low: "bg-primary/10 text-primary border-primary/20",
    Medium: "bg-chart-yellow/10 text-chart-yellow border-chart-yellow/20",
    High: "bg-destructive/10 text-destructive border-destructive/20",
  };
  return (
    <span className={cn(
      "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
      colors[risk as keyof typeof colors] || colors.Medium
    )}>
      {risk}
    </span>
  );
};

// ─── Strategy Card ───────────────────────────────────────────────────────────

interface StrategyCardProps {
  strategy: Strategy;
  index: number;
  onRequestAccess: (strategy: Strategy) => void;
}

const StrategyCard = ({ strategy, index, onRequestAccess }: StrategyCardProps) => {
  return (
    <div 
      className="group glass-card-hover rounded-xl p-5 animate-fade-in relative overflow-hidden"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Hover glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:to-transparent transition-all duration-500 pointer-events-none" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-3 gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
              {strategy.name}
            </h3>
            <p className="text-[11px] text-muted-foreground mt-1">
              {strategy.strategy_type} · {strategy.timeframe}
            </p>
          </div>
          <RiskBadge risk={strategy.risk_level} />
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground/80 leading-relaxed mb-4 line-clamp-2">
          {strategy.description}
        </p>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <MetricItem 
            icon={<TrendingUp className="w-3.5 h-3.5 text-primary" />}
            label="30D Return"
            value={`+${strategy.metrics.return_30d}%`}
            valueClass="text-primary"
          />
          <MetricItem 
            icon={<Shield className="w-3.5 h-3.5 text-destructive" />}
            label="Max DD"
            value={`${strategy.metrics.max_drawdown}%`}
            valueClass="text-destructive"
          />
          <MetricItem 
            icon={<Target className="w-3.5 h-3.5 text-chart-blue" />}
            label="Win Rate"
            value={`${strategy.metrics.win_rate}%`}
            valueClass="text-chart-blue"
            showBar
            barPct={strategy.metrics.win_rate}
          />
          <MetricItem 
            icon={<Activity className="w-3.5 h-3.5 text-chart-yellow" />}
            label="Avg RR"
            value={strategy.metrics.avg_rr}
            valueClass="text-chart-yellow"
          />
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {strategy.market_focus.map((market) => (
            <span key={market} className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-secondary/80 text-muted-foreground border border-border/50">
              {market}
            </span>
          ))}
          <span className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {strategy.execution_type}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border/40">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Min Capital</span>
            <span className="text-xs font-mono font-bold text-foreground">{strategy.min_capital_display}</span>
          </div>
          <Button 
            size="sm" 
            onClick={() => onRequestAccess(strategy)}
            className="h-8 px-3 text-xs gap-1.5 shadow-[0_0_12px_hsl(145_100%_39%/0.15)] opacity-80 group-hover:opacity-100 transition-opacity"
          >
            <Lock className="w-3 h-3" /> Request Access
          </Button>
        </div>
      </div>
    </div>
  );
};

const MetricItem = ({ 
  icon, label, value, valueClass = "text-foreground", showBar, barPct 
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
  showBar?: boolean;
  barPct?: number;
}) => (
  <div className="bg-secondary/40 rounded-lg p-2.5 border border-border/30">
    <div className="flex items-center gap-1.5 mb-1">
      {icon}
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
    <p className={cn("text-sm font-mono font-bold", valueClass)}>{value}</p>
    {showBar && barPct !== undefined && (
      <div className="h-1 bg-border/50 rounded-full mt-1.5 overflow-hidden">
        <div 
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${barPct}%`, opacity: 0.7 }}
        />
      </div>
    )}
  </div>
);

// ─── Vault Tab ───────────────────────────────────────────────────────────────

const VaultTab = () => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [stats, setStats] = useState<VaultStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [strategiesRes, statsRes] = await Promise.all([
          strategyVaultService.getStrategies(),
          strategyVaultService.getVaultStats()
        ]);
        setStrategies(strategiesRes.strategies);
        setStats(statsRes);
      } catch (err) {
        console.error("Failed to fetch strategies:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRequestAccess = (strategy: Strategy) => {
    setSelectedStrategy(strategy);
    setModalOpen(true);
  };

  const statsDisplay = [
    { label: "Strategies", value: stats?.strategies_count || 5 },
    { label: "Avg Win Rate", value: `${stats?.avg_win_rate || 61}%` },
    { label: "IB Verified", value: `${stats?.ib_verified_percent || 100}%` },
    { label: "License Days", value: stats?.license_days || 15 },
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="relative py-16 sm:py-24 text-center overflow-hidden">
        <AnimatedGridBackground />
        
        {/* Top border glow */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        
        <div className="container max-w-4xl px-4 relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-6 shadow-[0_0_20px_hsl(145_100%_39%/0.15)] animate-fade-in">
            <Lock className="w-3.5 h-3.5" />
            IB-Verified Access Only
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4 leading-tight animate-fade-in" style={{ animationDelay: '100ms' }}>
            Strategy <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">Vault</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-3 animate-fade-in" style={{ animationDelay: '200ms' }}>
            Institutional-grade algorithmic strategies. Built for precision. Designed for execution.
          </p>

          {/* Description */}
          <p className="text-sm text-muted-foreground/70 max-w-xl mx-auto leading-relaxed mb-8 animate-fade-in" style={{ animationDelay: '300ms' }}>
            Access rule-based, fully systemized trading algorithms built on market structure, liquidity, and execution logic. Each strategy is optimized for consistency, risk control, and capital efficiency.
          </p>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-muted-foreground mb-10 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-primary" /> No Custody
            </span>
            <span className="w-px h-4 bg-border hidden sm:block" />
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-primary" /> Verified Metrics
            </span>
            <span className="w-px h-4 bg-border hidden sm:block" />
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-chart-yellow" /> 15-Day License
            </span>
            <span className="w-px h-4 bg-border hidden sm:block" />
            <span className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-primary" /> MT5 Native
            </span>
          </div>

          {/* Stats Grid */}
          <div className="glass-card rounded-xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto animate-fade-in" style={{ animationDelay: '500ms' }}>
            {statsDisplay.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl sm:text-3xl font-bold font-mono text-primary">{s.value}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <Button 
            size="lg" 
            className="mt-8 gap-2 shadow-[0_0_30px_hsl(145_100%_39%/0.25)] animate-fade-in"
            style={{ animationDelay: '600ms' }}
            onClick={() => document.getElementById('strategies-section')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Explore Strategies <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Strategies Section */}
      <section id="strategies-section" className="container px-4 py-12 sm:py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Available Strategies</h2>
            <p className="text-sm text-muted-foreground mt-1">Click any card to view full metrics & request access</p>
          </div>
          <span className="text-xs font-mono text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full">
            {strategies.length} active
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {strategies.map((strategy, i) => (
              <StrategyCard 
                key={strategy.strategy_id} 
                strategy={strategy} 
                index={i}
                onRequestAccess={handleRequestAccess}
              />
            ))}
          </div>
        )}
      </section>

      {/* Disclaimer */}
      <section className="container px-4 pb-16">
        <div className="glass-card rounded-xl p-5 text-center border-chart-yellow/20">
          <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            <strong className="text-chart-yellow">Risk Disclaimer:</strong>{" "}
            Past performance does not guarantee future results. Algorithmic trading involves significant risk. Only trade with capital you can afford to lose.
          </p>
        </div>
      </section>

      {/* Request Access Modal */}
      {selectedStrategy && (
        <EnhancedRequestAccessModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          strategyId={selectedStrategy.strategy_id}
          strategyName={selectedStrategy.name}
        />
      )}
    </>
  );
};

// ─── Compare Tab ─────────────────────────────────────────────────────────────

const CompareTab = () => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    strategyVaultService.getStrategies()
      .then(res => setStrategies(res.strategies))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-8 px-4">
      <div className="flex items-start gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
          <GitCompare className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Compare Strategies</h1>
          <p className="text-sm text-muted-foreground mt-1">Side-by-side comparison of all available algorithms.</p>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="glass-card rounded-xl overflow-hidden hidden lg:block">
        <div className="px-5 py-3.5 border-b border-border/50 bg-muted/30 flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">All Strategies</span>
          <span className="text-xs font-mono text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">{strategies.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40">
                <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground px-5 py-3.5 font-medium">Algorithm</th>
                <th className="text-center text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">Risk</th>
                <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">
                  <span className="flex items-center justify-end gap-1"><TrendingUp className="w-3 h-3 text-primary" /> Return</span>
                </th>
                <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">
                  <span className="flex items-center justify-end gap-1"><Shield className="w-3 h-3 text-destructive" /> Max DD</span>
                </th>
                <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">Win Rate</th>
                <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">
                  <span className="flex items-center justify-end gap-1"><BarChart3 className="w-3 h-3 text-primary" /> Sharpe</span>
                </th>
                <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">Avg RR</th>
                <th className="text-right text-[10px] uppercase tracking-wider text-muted-foreground px-4 py-3.5 font-medium">Min Capital</th>
                <th className="px-4 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {strategies.map((s) => (
                <tr key={s.strategy_id} className="border-b border-border/25 hover:bg-accent/40 transition-colors group">
                  <td className="px-5 py-4">
                    <p className="font-medium text-foreground group-hover:text-primary transition-colors">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">{s.strategy_type}</p>
                  </td>
                  <td className="px-4 py-4 text-center"><RiskBadge risk={s.risk_level} /></td>
                  <td className="px-4 py-4 text-right"><span className="font-mono text-sm text-primary font-semibold">+{s.metrics.return_30d}%</span></td>
                  <td className="px-4 py-4 text-right"><span className="font-mono text-sm text-destructive">{s.metrics.max_drawdown}%</span></td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono text-sm">{s.metrics.win_rate}%</span>
                      <div className="w-16 h-1 bg-border/50 rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${s.metrics.win_rate}%`, opacity: 0.6 }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-sm">{s.metrics.sharpe_ratio}</td>
                  <td className="px-4 py-4 text-right font-mono text-sm text-muted-foreground">{s.metrics.avg_rr}</td>
                  <td className="px-4 py-4 text-right font-mono text-sm text-muted-foreground">{s.min_capital_display}</td>
                  <td className="px-4 py-4">
                    <Link 
                      to={`/strategy-wall/${s.strategy_id}`} 
                      className="inline-flex items-center gap-1 text-[11px] text-primary opacity-0 group-hover:opacity-100 transition-opacity font-medium"
                    >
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
      <div className="flex flex-col gap-3 lg:hidden">
        {strategies.map((s) => (
          <Link key={s.strategy_id} to={`/strategy-wall/${s.strategy_id}`} className="glass-card-hover rounded-xl p-4 block">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="text-sm font-semibold text-foreground">{s.name}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{s.strategy_type}</p>
              </div>
              <RiskBadge risk={s.risk_level} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-muted/40 rounded-lg p-2 text-center border border-border/30">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Return</p>
                <p className="text-xs font-mono font-bold text-primary">+{s.metrics.return_30d}%</p>
              </div>
              <div className="bg-muted/40 rounded-lg p-2 text-center border border-border/30">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Max DD</p>
                <p className="text-xs font-mono font-bold text-destructive">{s.metrics.max_drawdown}%</p>
              </div>
              <div className="bg-muted/40 rounded-lg p-2 text-center border border-border/30">
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Win Rate</p>
                <p className="text-xs font-mono font-bold">{s.metrics.win_rate}%</p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/40">
              <span className="text-xs text-muted-foreground font-mono">{s.min_capital_display} min</span>
              <span className="text-xs text-primary flex items-center gap-1">View <ArrowRight className="w-3 h-3" /></span>
            </div>
          </Link>
        ))}
      </div>

      <div className="glass-card rounded-xl p-4 mt-6 text-center border-chart-yellow/20">
        <p className="text-xs text-muted-foreground">Past performance does not guarantee future results. All data is from historical backtesting and live tracking.</p>
      </div>
    </div>
  );
};

// ─── Licenses Tab ────────────────────────────────────────────────────────────

const LicensesTab = () => {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  // Demo email for testing
  const userEmail = "demo@wetradedaily.com";

  useEffect(() => {
    strategyVaultService.getMyLicenses(userEmail)
      .then(res => setLicenses(res.licenses))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (licenseId: string) => {
    setDownloading(licenseId);
    try {
      const res = await strategyVaultService.downloadStrategy(licenseId);
      if (res.success && res.download_url) {
        // In production, this would trigger actual download
        alert(`Download link: ${res.download_url}\n\nExpires in ${res.expires_in_seconds} seconds`);
      }
    } catch (err: any) {
      alert(err.message || "Failed to generate download link");
    } finally {
      setDownloading(null);
    }
  };

  // Mock licenses for demo if none exist
  const displayLicenses = licenses.length > 0 ? licenses : [
    {
      license_id: "LIC-DEMO001",
      user_id: "demo_user",
      user_email: userEmail,
      strategy_id: "liquidity-breakout-pro",
      strategy_name: "Liquidity Breakout Pro",
      account_number: "51234567",
      broker: "Exness",
      status: "active" as const,
      activated_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      expires_at: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
      days_remaining: 9,
      download_enabled: true,
      download_count: 2,
      version: "2.1.0"
    },
    {
      license_id: "LIC-DEMO002",
      user_id: "demo_user",
      user_email: userEmail,
      strategy_id: "mean-reversion-alpha",
      strategy_name: "Mean Reversion Alpha",
      account_number: "51234567",
      broker: "Exness",
      status: "expired" as const,
      activated_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      expires_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      days_remaining: 0,
      download_enabled: false,
      download_count: 3,
      version: "1.8.0"
    }
  ];

  return (
    <div className="container max-w-3xl py-8 px-4">
      <div className="flex items-start gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
          <Award className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Licenses</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your active strategy licenses and downloads.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : displayLicenses.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center">
          <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Licenses Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Request access to a strategy to get your first license.</p>
          <Link to="/strategy-wall">
            <Button className="gap-2">
              <Layers className="w-4 h-4" /> Browse Strategies
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayLicenses.map((license) => {
            const isActive = license.status === "active";
            const isExpired = license.status === "expired";
            
            return (
              <div 
                key={license.license_id} 
                className={cn(
                  "glass-card rounded-xl p-5 relative overflow-hidden",
                  isActive ? "border-primary/20" : "border-destructive/15"
                )}
              >
                {/* Top border glow */}
                <div className={cn(
                  "absolute top-0 left-0 right-0 h-px",
                  isActive 
                    ? "bg-gradient-to-r from-transparent via-primary/40 to-transparent" 
                    : "bg-gradient-to-r from-transparent via-destructive/30 to-transparent"
                )} />
                
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Status Icon */}
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                    isActive 
                      ? "bg-primary/10 border border-primary/20" 
                      : "bg-destructive/10 border border-destructive/20"
                  )}>
                    {isActive ? (
                      <CheckCircle2 className="w-6 h-6 text-primary" />
                    ) : (
                      <XCircle className="w-6 h-6 text-destructive" />
                    )}
                  </div>
                  
                  {/* License Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="text-base font-semibold text-foreground">{license.strategy_name}</h3>
                      <span className={cn(
                        "text-[10px] font-semibold px-2.5 py-0.5 rounded-full",
                        isActive 
                          ? "bg-primary/10 text-primary border border-primary/20" 
                          : "bg-destructive/10 text-destructive border border-destructive/20"
                      )}>
                        {isActive ? "Active" : isExpired ? "Expired" : "Revoked"}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                        v{license.version}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-mono bg-secondary/80 px-2 py-0.5 rounded text-foreground/80">
                        {license.account_number}
                      </span>
                      <span>{license.broker}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {isActive 
                          ? `${license.days_remaining}d left` 
                          : `Expired ${new Date(license.expires_at).toLocaleDateString()}`
                        }
                      </span>
                      <span className="flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        {license.download_count} downloads
                      </span>
                    </div>
                    
                    {/* Progress Bar for Active Licenses */}
                    {isActive && (
                      <div className="mt-3">
                        <div className="h-1.5 bg-border/50 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${(license.days_remaining / 15) * 100}%`, opacity: 0.7 }}
                          />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">{license.days_remaining}/15 days remaining</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    {isActive ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDownload(license.license_id)}
                        disabled={downloading === license.license_id}
                        className="gap-1.5 text-xs border-primary/30 hover:border-primary/60 hover:text-primary touch-target"
                      >
                        {downloading === license.license_id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        Download EA
                      </Button>
                    ) : (
                      <Button 
                        size="sm"
                        className="gap-1.5 text-xs shadow-[0_0_12px_hsl(145_100%_39%/0.2)] touch-target"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Renew License
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* License Policy */}
      <div className="glass-card rounded-xl p-4 mt-6 border-primary/15">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">License Policy:</strong> Each license is bound to a single MT5 account ID and expires after 15 days. Renewal requires re-verification through the IB system. Downloads are tracked and secured.
        </p>
      </div>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const StrategyWallEnhanced = () => {
  const [activeTab, setActiveTab] = useState<Tab>("vault");
  const [showSidebar, setShowSidebar] = useState(false);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "vault", label: "Vault", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "compare", label: "Compare", icon: <GitCompare className="w-3.5 h-3.5" /> },
    { id: "licenses", label: "Licenses", icon: <Award className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Sidebar Navigation */}
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      <TickerBar />

      {/* Tab Navigation */}
      <div className="border-b border-border/50 bg-card/40 backdrop-blur-sm sticky top-0 z-20">
        <div className="container flex items-center gap-1 px-4 py-2.5">
          {/* Menu Button */}
          <button
            onClick={() => setShowSidebar(true)}
            className="p-2 -ml-2 mr-2 rounded-lg hover:bg-muted/50 transition-colors"
            data-testid="sidebar-toggle"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <Link to="/strategy-wall" className="flex items-center gap-2 mr-4">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-[10px]">S</span>
            </div>
            <span className="text-sm font-bold text-foreground">
              Strategy<span className="text-primary">Vault</span>
            </span>
          </Link>
          
          <div className="flex items-center gap-1 ml-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`tab-${tab.id}`}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all",
                  activeTab === tab.id
                    ? "bg-primary/15 text-primary shadow-[0_0_10px_hsl(145_100%_39%/0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "vault" && <VaultTab />}
        {activeTab === "compare" && <CompareTab />}
        {activeTab === "licenses" && <LicensesTab />}
      </div>
    </div>
  );
};

export default StrategyWallEnhanced;
