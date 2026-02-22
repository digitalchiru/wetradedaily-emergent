import { useState, useEffect, useMemo } from "react";
import {
  Search, Star, Shield, ChevronDown, ChevronRight, AlertTriangle, 
  TrendingUp, Zap, DollarSign, CheckCircle, XCircle, RefreshCw,
  Globe, Clock, Percent, Calculator, Target, IndianRupee
} from "lucide-react";
import brokerXrayService, { 
  Broker, CostCalculation, StrategyAnalysis, CapitalRequirements 
} from "@/services/brokerXray";
import { cn } from "@/lib/utils";

// ─── Helper Components ───────────────────────────────────────────────────────

const ScoreBar = ({ value, color = "bg-primary" }: { value: number; color?: string }) => (
  <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
    <div 
      className={`h-full rounded-full transition-all duration-700 ${color}`}
      style={{ width: `${Math.min(100, value)}%` }} 
    />
  </div>
);

const StatRow = ({ label, value, check }: { label: string; value: string | number; check?: boolean }) => (
  <div className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
    <div className="flex items-center gap-2">
      {check !== undefined && (
        check ? <CheckCircle className="w-4 h-4 text-primary" /> : <XCircle className="w-4 h-4 text-destructive" />
      )}
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
    <span className="text-xs font-semibold text-foreground">{value}</span>
  </div>
);

const SectionTitle = ({ icon: Icon, title, color = "text-primary" }: { icon: React.ElementType; title: string; color?: string }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className={`w-7 h-7 rounded-lg ${color.replace('text-', 'bg-')}/15 flex items-center justify-center`}>
      <Icon className={`w-4 h-4 ${color}`} />
    </div>
    <h3 className={`text-sm font-bold ${color}`}>{title}</h3>
  </div>
);

// ─── Broker Card ─────────────────────────────────────────────────────────────

interface BrokerCardProps {
  broker: Broker;
  isSelected: boolean;
  onSelect: () => void;
}

const BrokerCard = ({ broker, isSelected, onSelect }: BrokerCardProps) => {
  const tierColors = {
    1: "text-primary bg-primary/15",
    2: "text-chart-yellow bg-chart-yellow/15",
    3: "text-destructive bg-destructive/15"
  };

  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full text-left p-3 sm:p-4 rounded-xl border transition-all",
        isSelected 
          ? "border-primary bg-primary/5 shadow-[0_0_20px_rgba(0,255,136,0.1)]" 
          : "border-border/40 bg-card/50 hover:border-border hover:bg-card/80"
      )}
      data-testid={`broker-card-${broker.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-foreground truncate">{broker.name}</h4>
            <div className="flex items-center gap-1 text-chart-yellow">
              <Star className="w-3 h-3 fill-chart-yellow" />
              <span className="text-xs font-semibold">{broker.rating}</span>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{broker.regulation}</p>
        </div>
        <span className={cn(
          "px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0",
          tierColors[broker.regulation_tier as keyof typeof tierColors] || tierColors[2]
        )}>
          Tier {broker.regulation_tier}
        </span>
      </div>
      
      <div className="mt-3">
        <ScoreBar value={broker.trust_score} color={broker.trust_score >= 85 ? "bg-primary" : broker.trust_score >= 70 ? "bg-chart-yellow" : "bg-destructive"} />
        <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
          <span>Trust Score: {broker.trust_score}</span>
          <span>{broker.years_operating} yrs</span>
        </div>
      </div>
    </button>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const SuggestedBrokers = () => {
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [selectedBroker, setSelectedBroker] = useState<Broker | null>(null);
  
  // Calculator state
  const [calcParams, setCalcParams] = useState({
    account_size: 1000,
    lot_size: 0.1,
    trades_per_day: 3,
    days_per_month: 20,
    holding_type: "intraday" as const
  });
  
  // Strategy state
  const [strategyParams, setStrategyParams] = useState({
    win_rate: 50,
    risk_reward: 2,
    trades_per_month: 60,
    risk_per_trade: 20
  });
  
  // Capital state
  const [capitalParams, setCapitalParams] = useState({
    lot_size: 0.1,
    stop_loss_pips: 30
  });
  
  // API results
  const [costResult, setCostResult] = useState<CostCalculation | null>(null);
  const [strategyResult, setStrategyResult] = useState<StrategyAnalysis | null>(null);
  const [capitalResult, setCapitalResult] = useState<CapitalRequirements | null>(null);
  const [calculating, setCalculating] = useState(false);

  const filters = ["Forex", "CFD", "Low Spread", "ECN", "High Leverage", "Copy Trading", "Scalping"];

  // Fetch brokers
  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        const response = await brokerXrayService.getSuggestedBrokers({
          page_size: 50,
          search: search || undefined,
          filter_tags: activeFilter || undefined
        });
        setBrokers(response.brokers);
        if (response.brokers.length > 0 && !selectedBroker) {
          setSelectedBroker(response.brokers[0]);
        }
      } catch (error) {
        console.error("Failed to fetch brokers:", error);
      } finally {
        setLoading(false);
      }
    };
    
    const debounce = setTimeout(fetchBrokers, 300);
    return () => clearTimeout(debounce);
  }, [search, activeFilter]);

  // Calculate costs when broker or params change
  useEffect(() => {
    if (!selectedBroker) return;
    
    const calculate = async () => {
      setCalculating(true);
      try {
        const [costs, strategy, capital] = await Promise.all([
          brokerXrayService.calculateCosts({
            broker_id: selectedBroker.id,
            ...calcParams
          }),
          brokerXrayService.analyzeStrategy({
            broker_id: selectedBroker.id,
            ...strategyParams
          }),
          brokerXrayService.getCapitalRequirements({
            broker_id: selectedBroker.id,
            ...capitalParams
          })
        ]);
        
        setCostResult(costs);
        setStrategyResult(strategy);
        setCapitalResult(capital);
      } catch (error) {
        console.error("Calculation failed:", error);
      } finally {
        setCalculating(false);
      }
    };
    
    const debounce = setTimeout(calculate, 500);
    return () => clearTimeout(debounce);
  }, [selectedBroker, calcParams, strategyParams, capitalParams]);

  const inputClass = "w-full h-10 rounded-lg border border-border bg-secondary/50 text-foreground text-sm px-3 focus:outline-none focus:ring-2 focus:ring-primary/50";
  const selectClass = "w-full h-10 rounded-lg border border-border bg-secondary/50 text-foreground text-sm px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading brokers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-auto lg:h-[calc(100vh-120px)] animate-fade-in">
      
      {/* LEFT: Broker List */}
      <div className="w-full lg:w-72 shrink-0 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search broker..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-card/50 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            data-testid="broker-search"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-1.5">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(activeFilter === filter ? null : filter)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all",
                activeFilter === filter
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-secondary/50 text-muted-foreground border border-transparent hover:bg-secondary"
              )}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Broker Cards */}
        <div className="space-y-2 max-h-[400px] lg:max-h-[calc(100vh-280px)] overflow-y-auto pr-1 scrollbar-thin">
          {brokers.map((broker) => (
            <BrokerCard
              key={broker.id}
              broker={broker}
              isSelected={selectedBroker?.id === broker.id}
              onSelect={() => setSelectedBroker(broker)}
            />
          ))}
          {brokers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No brokers found
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Broker Analysis */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pb-20 lg:pb-4 space-y-4">
        {selectedBroker ? (
          <>
            {/* Broker Header */}
            <div className="glass-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-foreground">{selectedBroker.name}</h2>
                    <div className="flex items-center gap-1 text-chart-yellow">
                      <Star className="w-4 h-4 fill-chart-yellow" />
                      <span className="font-bold">{selectedBroker.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{selectedBroker.regulation}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/15 text-primary">
                      {selectedBroker.best_for}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {selectedBroker.years_operating} years operating
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-primary">{selectedBroker.trust_score}</p>
                  <p className="text-[10px] text-muted-foreground">Trust Score</p>
                </div>
              </div>
            </div>

            {/* Trust Analysis */}
            <div className="glass-card p-4 sm:p-5">
              <SectionTitle icon={Shield} title="Can I Trust This Broker?" color="text-primary" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StatRow label="Regulation Tier" value={`Tier ${selectedBroker.regulation_tier}`} check={selectedBroker.regulation_tier === 1} />
                <StatRow label="Years Operating" value={`${selectedBroker.years_operating} years`} check={selectedBroker.years_operating >= 10} />
                <StatRow label="Fund Segregation" value={selectedBroker.fund_segregation ? "Yes" : "No"} check={selectedBroker.fund_segregation} />
                <StatRow label="Negative Balance Protection" value={selectedBroker.negative_balance_protection ? "Yes" : "No"} check={selectedBroker.negative_balance_protection} />
                <StatRow label="Regulatory Actions" value={selectedBroker.regulatory_actions} check={selectedBroker.regulatory_actions === 0} />
                <StatRow label="Accepts Indian Clients" value={selectedBroker.accepts_indian_clients ? "Yes" : "No"} check={selectedBroker.accepts_indian_clients} />
              </div>
            </div>

            {/* Cost Calculator */}
            <div className="glass-card p-4 sm:p-5">
              <SectionTitle icon={DollarSign} title="What Will This Broker Cost Me?" color="text-chart-yellow" />
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Account Size ($)</label>
                  <input
                    type="number"
                    value={calcParams.account_size}
                    onChange={(e) => setCalcParams(p => ({ ...p, account_size: Number(e.target.value) }))}
                    className={inputClass}
                    data-testid="calc-account-size"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Lot Size</label>
                  <input
                    type="number"
                    step="0.01"
                    value={calcParams.lot_size}
                    onChange={(e) => setCalcParams(p => ({ ...p, lot_size: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Trades/Day</label>
                  <input
                    type="number"
                    value={calcParams.trades_per_day}
                    onChange={(e) => setCalcParams(p => ({ ...p, trades_per_day: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Holding Type</label>
                  <select
                    value={calcParams.holding_type}
                    onChange={(e) => setCalcParams(p => ({ ...p, holding_type: e.target.value as any }))}
                    className={selectClass}
                  >
                    <option value="intraday">Intraday</option>
                    <option value="swing">Swing</option>
                    <option value="position">Position</option>
                  </select>
                </div>
              </div>

              {costResult && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-secondary/30 rounded-xl">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Spread/Trade</p>
                    <p className="text-lg font-bold text-foreground">${costResult.spread_per_trade}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Commission/Trade</p>
                    <p className="text-lg font-bold text-foreground">${costResult.commission_per_trade}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Monthly Total</p>
                    <p className="text-lg font-bold text-chart-yellow">${costResult.total_monthly_cost}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">% of Account</p>
                    <p className={cn(
                      "text-lg font-bold",
                      costResult.cost_percentage > 5 ? "text-destructive" : "text-primary"
                    )}>{costResult.cost_percentage}%</p>
                  </div>
                </div>
              )}
            </div>

            {/* Strategy Analysis */}
            <div className="glass-card p-4 sm:p-5">
              <SectionTitle icon={Target} title="Will This Broker Kill My Strategy?" color="text-chart-purple" />
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Win Rate (%)</label>
                  <input
                    type="number"
                    value={strategyParams.win_rate}
                    onChange={(e) => setStrategyParams(p => ({ ...p, win_rate: Number(e.target.value) }))}
                    className={inputClass}
                    data-testid="strategy-win-rate"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Risk:Reward</label>
                  <input
                    type="number"
                    step="0.1"
                    value={strategyParams.risk_reward}
                    onChange={(e) => setStrategyParams(p => ({ ...p, risk_reward: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Trades/Month</label>
                  <input
                    type="number"
                    value={strategyParams.trades_per_month}
                    onChange={(e) => setStrategyParams(p => ({ ...p, trades_per_month: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Risk/Trade ($)</label>
                  <input
                    type="number"
                    value={strategyParams.risk_per_trade}
                    onChange={(e) => setStrategyParams(p => ({ ...p, risk_per_trade: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
              </div>

              {strategyResult && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-secondary/30 rounded-xl">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Edge Before Costs</p>
                      <p className="text-lg font-bold text-primary">${strategyResult.edge_before_costs}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Edge After Costs</p>
                      <p className={cn(
                        "text-lg font-bold",
                        strategyResult.edge_after_costs > 0 ? "text-primary" : "text-destructive"
                      )}>${strategyResult.edge_after_costs}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Edge Erosion</p>
                      <p className={cn(
                        "text-lg font-bold",
                        strategyResult.edge_erosion_percent > 30 ? "text-destructive" : "text-chart-yellow"
                      )}>{strategyResult.edge_erosion_percent}%</p>
                    </div>
                  </div>
                  
                  {!strategyResult.strategy_viable && (
                    <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-xl">
                      <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                      <p className="text-xs text-destructive">
                        Your strategy becomes unprofitable with this broker's costs. 
                        Breakeven win rate needed: {strategyResult.breakeven_winrate}% (your WR: {strategyResult.original_winrate}%)
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Capital Requirements */}
            <div className="glass-card p-4 sm:p-5">
              <SectionTitle icon={IndianRupee} title="How Much Capital Do I Need?" color="text-chart-blue" />
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Lot Size</label>
                  <input
                    type="number"
                    step="0.01"
                    value={capitalParams.lot_size}
                    onChange={(e) => setCapitalParams(p => ({ ...p, lot_size: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">Stop Loss (pips)</label>
                  <input
                    type="number"
                    value={capitalParams.stop_loss_pips}
                    onChange={(e) => setCapitalParams(p => ({ ...p, stop_loss_pips: Number(e.target.value) }))}
                    className={inputClass}
                  />
                </div>
              </div>

              {capitalResult && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-chart-yellow/10 border border-chart-yellow/30 text-center">
                      <p className="text-[10px] text-muted-foreground mb-1">Starter</p>
                      <p className="text-sm font-bold text-chart-yellow">${capitalResult.starter_usd}</p>
                      <p className="text-[10px] text-muted-foreground">₹{capitalResult.starter_inr.toLocaleString()}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-center">
                      <p className="text-[10px] text-muted-foreground mb-1">Comfortable</p>
                      <p className="text-sm font-bold text-primary">${capitalResult.comfortable_usd}</p>
                      <p className="text-[10px] text-muted-foreground">₹{capitalResult.comfortable_inr.toLocaleString()}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-chart-purple/10 border border-chart-purple/30 text-center">
                      <p className="text-[10px] text-muted-foreground mb-1">Professional</p>
                      <p className="text-sm font-bold text-chart-purple">${capitalResult.professional_usd}</p>
                      <p className="text-[10px] text-muted-foreground">₹{capitalResult.professional_inr.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-muted-foreground p-2 bg-secondary/30 rounded-lg">
                    <p>• <strong>Starter:</strong> Min deposit + small buffer. High risk.</p>
                    <p>• <strong>Comfortable:</strong> 2% risk rule. Sustainable trading.</p>
                    <p>• <strong>Professional:</strong> 1% risk + drawdown buffer. Recommended.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Volatility Behavior */}
            <div className="glass-card p-4 sm:p-5">
              <SectionTitle icon={Zap} title="Behavior in Bad Conditions" color="text-destructive" />
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-xs text-muted-foreground">Normal Spread</p>
                  <p className="text-lg font-bold text-primary">{selectedBroker.spread_avg} pips</p>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-xs text-muted-foreground">Worst Spread</p>
                  <p className="text-lg font-bold text-chart-yellow">{selectedBroker.worst_spread} pips</p>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-xs text-muted-foreground">NFP Spread</p>
                  <p className="text-lg font-bold text-destructive">{selectedBroker.nfp_spread} pips</p>
                </div>
                <div className="text-center p-3 bg-secondary/30 rounded-xl">
                  <p className="text-xs text-muted-foreground">Stability Score</p>
                  <p className={cn(
                    "text-lg font-bold",
                    selectedBroker.stability_score >= 85 ? "text-primary" : 
                    selectedBroker.stability_score >= 70 ? "text-chart-yellow" : "text-destructive"
                  )}>{selectedBroker.stability_score}/100</p>
                </div>
              </div>
              
              <div className="mt-3 text-[10px] text-muted-foreground p-2 bg-secondary/30 rounded-lg">
                <p>• Spread widening during news events is normal</p>
                <p>• Stability score reflects execution consistency over past 30 days</p>
                <p>• Higher stability = more predictable trading conditions</p>
              </div>
            </div>

            {/* Risk Flags */}
            {(selectedBroker.max_leverage > 500 || selectedBroker.regulation_tier > 1 || selectedBroker.stability_score < 75) && (
              <div className="glass-card p-4 sm:p-5 border-chart-yellow/30">
                <SectionTitle icon={AlertTriangle} title="Risk Flags" color="text-chart-yellow" />
                <div className="space-y-2">
                  {selectedBroker.max_leverage > 500 && (
                    <div className="flex items-start gap-2 p-2 bg-chart-yellow/5 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground">
                        High leverage ({selectedBroker.leverage}) can magnify losses quickly. Use with caution.
                      </p>
                    </div>
                  )}
                  {selectedBroker.regulation_tier > 1 && (
                    <div className="flex items-start gap-2 p-2 bg-chart-yellow/5 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground">
                        Tier {selectedBroker.regulation_tier} regulation offers less investor protection than Tier 1.
                      </p>
                    </div>
                  )}
                  {selectedBroker.stability_score < 75 && (
                    <div className="flex items-start gap-2 p-2 bg-chart-yellow/5 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground">
                        Lower stability score indicates occasional execution issues. May affect scalping.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Select a broker to see analysis</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuggestedBrokers;
