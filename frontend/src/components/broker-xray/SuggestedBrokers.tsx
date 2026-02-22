import { useState, useEffect, useRef } from "react";
import {
  Search, Star, Shield, ChevronDown, ChevronRight,
  AlertTriangle, TrendingUp, Zap, BarChart3,
  Target, DollarSign, Scale, FlameKindling, CheckCircle, XCircle
} from "lucide-react";

const brokers = [
  {
    id: 1, name: "IC Markets", rating: 4.8, spread: 0.1, commission: 7, speed: "Ultra Fast",
    regulation: "ASIC / CySEC", regulationTier: 1, leverage: "1:500", bestFor: "Scalpers",
    swapLong: -3.2, swapShort: -1.1, tripleSwap: "Wednesday", yearsOp: 15,
    segregated: true, nbp: true, penalties: 0, worstSpread: 1.8, nfpSpread: 3.1,
    stabilityScore: 82, marginPct: 0.2,
  },
  {
    id: 2, name: "Pepperstone", rating: 4.7, spread: 0.2, commission: 7, speed: "Fast",
    regulation: "FCA / ASIC", regulationTier: 1, leverage: "1:500", bestFor: "Day Traders",
    swapLong: -2.8, swapShort: -1.5, tripleSwap: "Wednesday", yearsOp: 13,
    segregated: true, nbp: true, penalties: 0, worstSpread: 2.1, nfpSpread: 3.5,
    stabilityScore: 79, marginPct: 0.2,
  },
  {
    id: 3, name: "Exness", rating: 4.6, spread: 0.3, commission: 3.5, speed: "Fast",
    regulation: "FCA / CySEC", regulationTier: 2, leverage: "1:2000", bestFor: "High Leverage",
    swapLong: -4.1, swapShort: -0.8, tripleSwap: "Wednesday", yearsOp: 14,
    segregated: true, nbp: false, penalties: 1, worstSpread: 3.2, nfpSpread: 5.8,
    stabilityScore: 65, marginPct: 0.05,
  },
  {
    id: 4, name: "XM", rating: 4.5, spread: 0.6, commission: 0, speed: "Medium",
    regulation: "CySEC / ASIC", regulationTier: 2, leverage: "1:888", bestFor: "Beginners",
    swapLong: -5.2, swapShort: -2.1, tripleSwap: "Wednesday", yearsOp: 12,
    segregated: true, nbp: true, penalties: 2, worstSpread: 4.5, nfpSpread: 6.2,
    stabilityScore: 60, marginPct: 0.11,
  },
  {
    id: 5, name: "FXTM", rating: 4.4, spread: 0.5, commission: 4, speed: "Fast",
    regulation: "FCA / CySEC", regulationTier: 2, leverage: "1:1000", bestFor: "Swing Traders",
    swapLong: -3.9, swapShort: -1.7, tripleSwap: "Wednesday", yearsOp: 11,
    segregated: true, nbp: true, penalties: 1, worstSpread: 3.8, nfpSpread: 5.0,
    stabilityScore: 71, marginPct: 0.1,
  },
  {
    id: 6, name: "Zerodha", rating: 4.6, spread: 0, commission: 20, speed: "Fast",
    regulation: "SEBI", regulationTier: 1, leverage: "1:5", bestFor: "Indian Markets",
    swapLong: 0, swapShort: 0, tripleSwap: "N/A", yearsOp: 14,
    segregated: true, nbp: true, penalties: 0, worstSpread: 0, nfpSpread: 0,
    stabilityScore: 95, marginPct: 20,
  },
];

const filters = ["Forex", "Crypto", "Indian Markets", "Low Spread", "Low Brokerage", "Scalping", "Swing"];

const calcSafetyScore = (b: typeof brokers[0]) => {
  let score = 0;
  if (b.regulationTier === 1) score += 40;
  else if (b.regulationTier === 2) score += 25;
  if (b.segregated) score += 20;
  if (b.nbp) score += 10;
  if (b.yearsOp >= 8) score += 10;
  score -= b.penalties * 5;
  return Math.max(0, Math.min(100, score));
};

const useCountUp = (target: number, duration = 800) => {
  const [value, setValue] = useState(0);
  const ref = useRef(target);
  useEffect(() => {
    ref.current = target;
    let start = 0;
    const steps = 40;
    const increment = target / steps;
    const interval = duration / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= ref.current) { setValue(ref.current); clearInterval(timer); }
      else setValue(Math.round(start));
    }, interval);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
};

const ScoreBar = ({ value, color = "bg-primary", animated = false }: { value: number; color?: string; animated?: boolean }) => {
  const [width, setWidth] = useState(animated ? 0 : value);
  useEffect(() => {
    if (animated) { const t = setTimeout(() => setWidth(value), 120); return () => clearTimeout(t); }
  }, [value, animated]);
  return (
    <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`}
        style={{ width: `${width}%`, transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)" }} />
    </div>
  );
};

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`glass-card p-4 sm:p-5 shadow-[0_4px_24px_hsl(0_0%_0%/0.35)] animate-fade-in ${className}`}>
    {children}
  </div>
);

const SectionHeader = ({ icon: Icon, title, color = "text-primary" }: { icon: React.ElementType; title: string; color?: string }) => (
  <div className="flex items-center gap-2.5 mb-4">
    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color === "text-primary" ? "bg-primary/10" : color === "text-chart-yellow" ? "bg-chart-yellow/10" : color === "text-chart-blue" ? "bg-chart-blue/10" : color === "text-chart-purple" ? "bg-chart-purple/10" : "bg-destructive/10"}`}>
      <Icon className={`w-3.5 h-3.5 ${color}`} />
    </div>
    <h3 className={`font-bold text-sm sm:text-base ${color} leading-tight`}>{title}</h3>
  </div>
);

const MiniStat = ({ label, value, color = "text-foreground" }: { label: string; value: string; color?: string }) => (
  <div className="bg-secondary/60 border border-border/50 rounded-xl p-3 text-center shadow-[0_2px_8px_hsl(0_0%_0%/0.2)]">
    <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1 leading-tight">{label}</p>
    <p className={`text-sm font-bold ${color}`}>{value}</p>
  </div>
);

const inputClass = "w-full bg-secondary/80 border border-border rounded-xl px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-[inset_0_1px_4px_hsl(0_0%_0%/0.2)]";
const labelClass = "text-[10px] uppercase tracking-wider text-muted-foreground block mb-1.5 font-semibold";

const SuggestedBrokers = () => {
  const [selectedBroker, setSelectedBroker] = useState(brokers[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [showBrokerList, setShowBrokerList] = useState(false);
  const [visible, setVisible] = useState(false);

  const [accountSize, setAccountSize] = useState("10000");
  const [lotSize, setLotSize] = useState("1");
  const [tradesPerDay, setTradesPerDay] = useState("5");
  const [daysPerMonth, setDaysPerMonth] = useState("20");
  const [holdingType, setHoldingType] = useState("intraday");

  const [winRate, setWinRate] = useState("50");
  const [rrRatio, setRrRatio] = useState("2");
  const [tradesPerMonth, setTradesPerMonth] = useState("80");

  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, [selectedBroker.id]);

  const toggleFilter = (f: string) =>
    setActiveFilters(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);

  const safetyScore = calcSafetyScore(selectedBroker);
  const safetyColor = safetyScore >= 70 ? "text-primary" : safetyScore >= 50 ? "text-chart-yellow" : "text-destructive";
  const safetyBarColor = safetyScore >= 70 ? "bg-primary" : safetyScore >= 50 ? "bg-chart-yellow" : "bg-destructive";
  const animatedSafety = useCountUp(safetyScore);

  const lots = parseFloat(lotSize) || 1;
  const trades = parseInt(tradesPerDay) || 1;
  const days = parseInt(daysPerMonth) || 20;
  const acct = parseFloat(accountSize) || 10000;
  const spreadCost = selectedBroker.spread * 10 * lots;
  const commCost = selectedBroker.commission * lots;
  const slipCost = 0.5 * lots;
  const swapCost = holdingType === "overnight" ? Math.abs(selectedBroker.swapLong) * lots : 0;
  const totalPerTrade = spreadCost + commCost + slipCost + swapCost;
  const monthlyTotal = totalPerTrade * trades * days;
  const costPct = ((monthlyTotal / acct) * 100).toFixed(1);
  const animatedMonthly = useCountUp(Math.round(monthlyTotal));

  const wr = parseFloat(winRate) / 100 || 0.5;
  const rr = parseFloat(rrRatio) || 2;
  const tpm = parseInt(tradesPerMonth) || 80;
  const edgeBefore = ((wr * rr - (1 - wr)) * 100).toFixed(2);
  const edgeAfterRaw = parseFloat(edgeBefore) - monthlyTotal / (tpm * 100 * lots);
  const edgeAfter = edgeAfterRaw.toFixed(2);
  const edgeLost = (parseFloat(edgeBefore) - parseFloat(edgeAfter)).toFixed(2);

  const marginRequired = (100000 * lots * selectedBroker.marginPct).toFixed(0);
  const minSafeCapital = (lots * 100000 * 0.02 / 0.02).toFixed(0);
  const recommendedCapital = (parseFloat(minSafeCapital) * 2).toFixed(0);

  const riskFlags: string[] = [];
  const leverageNum = parseInt(selectedBroker.leverage.split(":")[1] || "0");
  if (leverageNum > 1000) riskFlags.push("Extremely high leverage (>1:1000)");
  if (selectedBroker.regulationTier === 3) riskFlags.push("Offshore regulation only");
  if (selectedBroker.worstSpread / selectedBroker.spread > 10 && selectedBroker.spread > 0) riskFlags.push("Extreme spread spikes during volatility");
  if (selectedBroker.penalties > 0) riskFlags.push(`${selectedBroker.penalties} regulatory action(s) on record`);
  if (selectedBroker.commission > 8) riskFlags.push("Commission above peer average");

  const filteredBrokers = brokers.filter(b => b.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const BrokerCard = ({ broker }: { broker: typeof brokers[0] }) => {
    const s = calcSafetyScore(broker);
    const isActive = selectedBroker.id === broker.id;
    return (
      <button
        onClick={() => { setSelectedBroker(broker); setShowBrokerList(false); }}
        className={`w-full text-left p-3.5 rounded-[14px] transition-all duration-200 group border shadow-[0_2px_12px_hsl(0_0%_0%/0.25)] ${isActive ? "bg-primary/8 border-primary/40 shadow-[0_0_20px_hsl(145_100%_39%/0.12)]" : "bg-card/60 border-border hover:border-border/80 hover:bg-secondary/40"}`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-bold text-foreground text-sm">{broker.name}</span>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-chart-yellow fill-chart-yellow" />
            <span className="text-xs font-bold text-chart-yellow">{broker.rating}</span>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground mb-2">{broker.regulation}</p>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <ScoreBar value={s} color={s >= 70 ? "bg-primary" : s >= 50 ? "bg-chart-yellow" : "bg-destructive"} animated />
          </div>
          <span className={`text-[10px] font-black shrink-0 ${s >= 70 ? "text-primary" : s >= 50 ? "text-chart-yellow" : "text-destructive"}`}>{s}</span>
        </div>
      </button>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-3 lg:gap-5 animate-fade-in">

      {/* Mobile Broker Selector */}
      <div className="lg:hidden">
        <button
          onClick={() => setShowBrokerList(!showBrokerList)}
          className="w-full glass-card p-3.5 flex items-center justify-between shadow-[0_4px_16px_hsl(0_0%_0%/0.3)]"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-bold text-foreground text-sm leading-tight">{selectedBroker.name}</p>
              <p className="text-[10px] text-muted-foreground">{selectedBroker.regulation}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-chart-yellow fill-chart-yellow" />
              <span className="text-xs font-bold text-chart-yellow">{selectedBroker.rating}</span>
            </div>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${showBrokerList ? "rotate-180" : ""}`} />
          </div>
        </button>

        {showBrokerList && (
          <div className="mt-2 space-y-2 animate-fade-in">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input type="text" placeholder="Search broker…" value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-secondary/80 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-[inset_0_1px_4px_hsl(0_0%_0%/0.2)]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {filters.map(f => (
                <button key={f} onClick={() => toggleFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${activeFilters.includes(f) ? "bg-primary/20 text-primary border border-primary/30" : "bg-secondary/60 text-muted-foreground border border-border/50 hover:text-foreground"}`}>
                  {f}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto scrollbar-thin pr-1">
              {filteredBrokers.map(broker => <BrokerCard key={broker.id} broker={broker} />)}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Left Panel */}
      <div className="hidden lg:flex w-64 xl:w-72 shrink-0 flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search broker…" value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-secondary/80 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-[inset_0_1px_4px_hsl(0_0%_0%/0.2)] transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filters.map(f => (
            <button key={f} onClick={() => toggleFilter(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${activeFilters.includes(f) ? "bg-primary/20 text-primary border border-primary/30" : "bg-secondary/60 text-muted-foreground border border-border/50 hover:text-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-0.5">
          {filteredBrokers.map(broker => <BrokerCard key={broker.id} broker={broker} />)}
        </div>
      </div>

      {/* Right Panel */}
      <div className={`flex-1 space-y-3 pb-24 lg:pb-6 transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>

        {/* Desktop broker header */}
        <div className="hidden lg:flex glass-card p-4 items-center justify-between gap-3 shadow-[0_4px_24px_hsl(0_0%_0%/0.3)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground truncate">{selectedBroker.name}</h2>
              <p className="text-xs text-muted-foreground">{selectedBroker.regulation} · {selectedBroker.bestFor}</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-center gap-1 justify-end mb-0.5">
              <Star className="w-3.5 h-3.5 text-chart-yellow fill-chart-yellow" />
              <span className="font-bold text-chart-yellow">{selectedBroker.rating}</span>
            </div>
            <p className="text-[10px] text-muted-foreground">{selectedBroker.yearsOp} yrs operating</p>
          </div>
        </div>

        {/* Trust Score */}
        <Card>
          <SectionHeader icon={Shield} title="Can I Trust This Broker?" />
          <div className="flex flex-col sm:flex-row gap-5 items-center">
            <div className="flex flex-col items-center gap-2 shrink-0">
              <div className="relative w-24 h-24">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="38" fill="none" stroke="hsl(220,14%,18%)" strokeWidth="7" />
                  <circle cx="48" cy="48" r="38" fill="none"
                    stroke={safetyScore >= 70 ? "hsl(145,100%,39%)" : safetyScore >= 50 ? "hsl(45,93%,58%)" : "hsl(350,100%,55%)"}
                    strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={`${(safetyScore / 100) * 239} 239`}
                    style={{ transition: "stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-2xl font-black ${safetyColor}`}>{animatedSafety}</span>
                  <span className="text-[8px] text-muted-foreground">/100</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                safetyScore >= 70 ? "bg-primary/10 text-primary border-primary/20"
                : safetyScore >= 50 ? "bg-chart-yellow/10 text-chart-yellow border-chart-yellow/20"
                : "bg-destructive/10 text-destructive border-destructive/20"
              }`}>
                {safetyScore >= 70 ? "Trusted" : safetyScore >= 50 ? "Moderate" : "High Risk"}
              </span>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {[
                { label: "Regulation Tier", value: `Tier ${selectedBroker.regulationTier}`, ok: selectedBroker.regulationTier === 1 },
                { label: "Years Operating", value: `${selectedBroker.yearsOp} years`, ok: selectedBroker.yearsOp >= 8 },
                { label: "Fund Segregation", value: selectedBroker.segregated ? "Yes" : "No", ok: selectedBroker.segregated },
                { label: "Negative Balance Protection", value: selectedBroker.nbp ? "Yes" : "No", ok: selectedBroker.nbp },
                { label: "Regulatory Actions (5yr)", value: `${selectedBroker.penalties}`, ok: selectedBroker.penalties === 0 },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3 bg-secondary/40 border border-border/40 rounded-xl px-3 py-2.5 shadow-[0_1px_4px_hsl(0_0%_0%/0.15)]">
                  {row.ok
                    ? <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                    : <XCircle className="w-4 h-4 text-destructive shrink-0" />}
                  <span className="text-xs text-muted-foreground flex-1 font-medium">{row.label}</span>
                  <span className="text-xs font-bold text-foreground shrink-0">{row.value}</span>
                </div>
              ))}
              <div className="pt-1">
                <ScoreBar value={safetyScore} color={safetyBarColor} animated />
              </div>
            </div>
          </div>
        </Card>

        {/* Cost Simulator */}
        <Card>
          <SectionHeader icon={DollarSign} title="What Will This Broker Cost Me?" color="text-chart-yellow" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            {[
              { label: "Account Size ($)", value: accountSize, setter: setAccountSize },
              { label: "Lot Size", value: lotSize, setter: setLotSize },
              { label: "Trades / Day", value: tradesPerDay, setter: setTradesPerDay },
              { label: "Days / Month", value: daysPerMonth, setter: setDaysPerMonth },
            ].map(f => (
              <div key={f.label}>
                <label className={labelClass}>{f.label}</label>
                <input type="number" value={f.value} onChange={e => f.setter(e.target.value)} className={inputClass} min="0" />
              </div>
            ))}
            <div>
              <label className={labelClass}>Holding Type</label>
              <select value={holdingType} onChange={e => setHoldingType(e.target.value)} className={inputClass}>
                <option value="intraday">Intraday</option>
                <option value="overnight">Overnight</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            <MiniStat label="Spread / trade" value={`$${spreadCost.toFixed(2)}`} />
            <MiniStat label="Commission / trade" value={`$${commCost.toFixed(2)}`} />
            <MiniStat label="Slippage est." value={`$${slipCost.toFixed(2)}`} />
            <MiniStat label="Swap / trade" value={`$${swapCost.toFixed(2)}`} />
          </div>
          <div className="bg-chart-yellow/8 border border-chart-yellow/20 rounded-2xl p-4 text-center shadow-[0_4px_20px_hsl(45_93%_58%/0.08)]">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">Estimated Monthly Cost</p>
            <p className="text-4xl sm:text-5xl font-black text-chart-yellow leading-none">${animatedMonthly.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-2">
              <span className="font-bold text-chart-yellow">{costPct}%</span> of your ${parseInt(accountSize).toLocaleString()} account per month
            </p>
          </div>
        </Card>

        {/* Strategy Survival */}
        <Card>
          <SectionHeader icon={Target} title="Will This Broker Kill My Strategy?" color="text-chart-purple" />
          <p className="text-xs text-muted-foreground mb-4">Enter your strategy stats to see how much edge survives after broker costs.</p>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: "Win Rate (%)", value: winRate, setter: setWinRate },
              { label: "Risk : Reward", value: rrRatio, setter: setRrRatio },
              { label: "Trades / Month", value: tradesPerMonth, setter: setTradesPerMonth },
            ].map(f => (
              <div key={f.label}>
                <label className={labelClass}>{f.label}</label>
                <input type="number" value={f.value} onChange={e => f.setter(e.target.value)} className={inputClass} min="0" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { label: "Edge Before", value: `+${edgeBefore}%`, bg: "bg-primary/8 border-primary/20", color: "text-primary" },
              { label: "After Costs", value: `${parseFloat(edgeAfter) >= 0 ? "+" : ""}${edgeAfter}%`, bg: parseFloat(edgeAfter) > 0 ? "bg-primary/5 border-primary/10" : "bg-destructive/10 border-destructive/20", color: parseFloat(edgeAfter) > 0 ? "text-primary" : "text-destructive" },
              { label: "Edge Lost", value: `-${edgeLost}%`, bg: "bg-destructive/10 border-destructive/20", color: "text-destructive" },
            ].map(c => (
              <div key={c.label} className={`${c.bg} border rounded-2xl p-3 sm:p-4 text-center shadow-[0_2px_8px_hsl(0_0%_0%/0.2)]`}>
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1.5 leading-tight">{c.label}</p>
                <p className={`text-lg sm:text-2xl font-black ${c.color}`}>{c.value}</p>
              </div>
            ))}
          </div>
          {parseFloat(edgeAfter) <= 0 && (
            <div className="flex items-start gap-2.5 bg-destructive/10 border border-destructive/20 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
              <p className="text-xs text-destructive font-semibold">This broker's costs will completely erode your edge at these settings.</p>
            </div>
          )}
        </Card>

        {/* Capital Reality */}
        <Card>
          <SectionHeader icon={Scale} title="How Much Capital Do I Need?" color="text-chart-blue" />
          <p className="text-xs text-muted-foreground mb-4">To trade {lotSize} lot(s) safely with {selectedBroker.name}</p>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { label: "Margin Required", value: `$${parseInt(marginRequired).toLocaleString()}`, sub: `${selectedBroker.marginPct}% margin rate`, bg: "bg-secondary/60 border-border/50", color: "text-foreground" },
              { label: "Min Safe Capital", value: `$${parseInt(minSafeCapital).toLocaleString()}`, sub: "2% risk rule", bg: "bg-chart-blue/8 border-chart-blue/20", color: "text-chart-blue" },
              { label: "Recommended", value: `$${parseInt(recommendedCapital).toLocaleString()}`, sub: "comfortable buffer", bg: "bg-primary/8 border-primary/20", color: "text-primary" },
            ].map(m => (
              <div key={m.label} className={`${m.bg} border rounded-2xl p-3 sm:p-4 text-center shadow-[0_2px_8px_hsl(0_0%_0%/0.2)]`}>
                <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1.5 leading-tight">{m.label}</p>
                <p className={`text-sm sm:text-xl font-black ${m.color}`}>{m.value}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">{m.sub}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Volatility Behavior */}
        <Card>
          <SectionHeader icon={Zap} title="Behavior in Bad Conditions" color="text-chart-yellow" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            <MiniStat label="Normal Spread" value={`${selectedBroker.spread} pips`} color="text-primary" />
            <MiniStat label="Worst Spread (30d)" value={`${selectedBroker.worstSpread} pips`} color="text-destructive" />
            <MiniStat label="During NFP" value={`${selectedBroker.nfpSpread} pips`} color="text-destructive" />
            <MiniStat label="Spike Multiplier"
              value={selectedBroker.spread > 0 ? `${(selectedBroker.nfpSpread / selectedBroker.spread).toFixed(0)}x` : "N/A"}
              color="text-chart-yellow" />
          </div>
          <div className="bg-secondary/40 border border-border/40 rounded-xl p-3 mb-3">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-2">30-Day Spread Variance · Red = News Events</p>
            <div className="flex items-end gap-[2px] h-10">
              {[20,22,18,25,20,85,90,48,28,20,22,18,25,30,20,55,72,36,22,18,20,25,30,22].map((h, i) => (
                <div key={i} className={`flex-1 rounded-t-sm transition-all duration-500 ${h > 60 ? "bg-destructive/60" : "bg-primary/35"}`}
                  style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Stability Score</span>
              <span className="font-bold text-foreground">{selectedBroker.stabilityScore}%</span>
            </div>
            <ScoreBar value={selectedBroker.stabilityScore} animated
              color={selectedBroker.stabilityScore >= 75 ? "bg-primary" : selectedBroker.stabilityScore >= 55 ? "bg-chart-yellow" : "bg-destructive"} />
          </div>
        </Card>

        {/* Scaling Impact */}
        <Card>
          <SectionHeader icon={TrendingUp} title="Scaling Impact Check" color="text-chart-blue" />
          <p className="text-xs text-muted-foreground mb-4">Monthly costs & capital requirement as you scale lot size</p>
          <div className="space-y-2.5">
            {[1, 5, 10].map(l => {
              const mCost = totalPerTrade * trades * days * l;
              const cap = parseFloat(minSafeCapital) * l;
              const pct = ((mCost / (cap || 1)) * 100).toFixed(1);
              return (
                <div key={l} className="bg-secondary/50 border border-border/50 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-[0_2px_8px_hsl(0_0%_0%/0.2)]">
                  <div className="w-10 h-10 rounded-xl bg-chart-blue/10 border border-chart-blue/20 flex items-center justify-center shrink-0">
                    <span className="font-black text-chart-blue text-xs">{l}L</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-foreground">{l} lot{l > 1 ? "s" : ""} · {trades} trades/day</span>
                      <span className="text-sm font-black text-chart-yellow">${mCost.toFixed(0)}<span className="text-[10px] font-normal text-muted-foreground">/mo</span></span>
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground mb-2">
                      <span>Capital: ${cap.toLocaleString()}</span>
                      <span>{pct}% cost ratio</span>
                    </div>
                    <ScoreBar value={Math.min(parseFloat(pct) * 4, 100)} animated
                      color={parseFloat(pct) > 10 ? "bg-destructive" : parseFloat(pct) > 5 ? "bg-chart-yellow" : "bg-primary"} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Risk Flags */}
        <Card>
          <SectionHeader icon={AlertTriangle} title="Risk Flags" color="text-destructive" />
          {riskFlags.length === 0 ? (
            <div className="flex items-center gap-3 bg-primary/8 border border-primary/20 rounded-2xl p-4 shadow-[0_2px_8px_hsl(145_100%_39%/0.06)]">
              <CheckCircle className="w-5 h-5 text-primary shrink-0" />
              <p className="text-sm font-semibold text-primary">No major risk flags detected for this broker.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {riskFlags.map((flag, i) => (
                <div key={i} className="flex items-start gap-3 bg-destructive/8 border border-destructive/20 rounded-xl p-3.5 shadow-[0_2px_8px_hsl(350_100%_55%/0.06)]">
                  <AlertTriangle className="w-4 h-4 text-chart-yellow mt-0.5 shrink-0" />
                  <p className="text-xs text-foreground/80 font-medium">{flag}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Final Verdict */}
        <Card className="border-primary/20 shadow-[0_4px_24px_hsl(145_100%_39%/0.08)]">
          <SectionHeader icon={BarChart3} title="Final Broker Verdict" />
          <div className="space-y-2 mb-5">
            {[
              { label: "Best For", value: selectedBroker.bestFor, color: "text-primary" },
              { label: "Not Ideal For", value: selectedBroker.regulationTier >= 2 ? "Highly regulated environments" : "Ultra-high frequency scalping", color: "text-chart-yellow" },
              { label: "Capital Needed", value: `$${parseInt(recommendedCapital).toLocaleString()}`, color: "text-chart-blue" },
              { label: "Monthly Cost", value: `$${monthlyTotal.toFixed(0)}`, color: "text-chart-yellow" },
              { label: "Edge Erosion", value: `${edgeLost}% of strategy edge`, color: parseFloat(edgeLost) > 2 ? "text-destructive" : "text-primary" },
            ].map(v => (
              <div key={v.label} className="flex items-center justify-between bg-secondary/50 border border-border/40 rounded-xl px-4 py-3 shadow-[0_1px_4px_hsl(0_0%_0%/0.15)]">
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-primary/60" />
                  {v.label}
                </span>
                <span className={`text-xs font-bold ${v.color} ml-3 text-right`}>{v.value}</span>
              </div>
            ))}
          </div>
          <button className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm transition-all duration-300 hover:shadow-[0_0_24px_hsl(145_100%_39%/0.4)] hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 shadow-[0_4px_16px_hsl(145_100%_39%/0.2)]">
            <FlameKindling className="w-4 h-4" />
            Create Account via WeTradeDaily
          </button>
          <p className="text-[10px] text-muted-foreground text-center mt-2.5">Unlock My Broker X-Ray Analytics after account creation</p>
        </Card>

      </div>
    </div>
  );
};

export default SuggestedBrokers;
