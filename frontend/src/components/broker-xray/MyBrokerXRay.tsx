import { useState, useEffect, useMemo } from "react";
import {
  Shield, RefreshCw, AlertTriangle, TrendingDown, TrendingUp,
  Activity, BarChart2, Zap, ChevronRight, ChevronDown,
  Link2, HelpCircle, Server, Lock, Plus, Calendar,
  Clock, Target, Flame, Award, AlertCircle, User
} from "lucide-react";
import brokerXrayService, { Broker } from "@/services/brokerXray";
import userAccountsService, {
  LinkedAccount, UserProfile, AccountDataResponse, DatePreset, DailyTradingData
} from "@/services/userAccounts";
import { cn } from "@/lib/utils";

// ─── Helper Functions ────────────────────────────────────────────────────────

function formatTime(mins: number): string {
  if (mins < 60) return `${Math.round(mins)}m`;
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatCurrency(val: number): string {
  return val >= 0 ? `$${val.toFixed(2)}` : `-$${Math.abs(val).toFixed(2)}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const StatCard = ({ 
  label, 
  value, 
  sub, 
  highlight,
  icon: Icon
}: { 
  label: string; 
  value: string | number; 
  sub?: string; 
  highlight?: "green" | "red" | "yellow" | "blue";
  icon?: React.ElementType;
}) => {
  const colors = {
    green: "text-primary",
    red: "text-destructive",
    yellow: "text-chart-yellow",
    blue: "text-chart-blue"
  };
  const color = highlight ? colors[highlight] : "text-foreground";
  
  return (
    <div className="bg-secondary/40 border border-border/60 rounded-xl p-3 sm:p-4">
      <div className="flex items-start justify-between">
        <p className="text-[10px] sm:text-xs text-muted-foreground mb-1 leading-tight">{label}</p>
        {Icon && <Icon className={cn("w-3.5 h-3.5", color)} />}
      </div>
      <p className={cn("text-sm sm:text-base font-bold", color)}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
};

const SectionTitle = ({ icon: Icon, title, color = "text-primary" }: { icon: React.ElementType; title: string; color?: string }) => (
  <div className="flex items-center gap-2 mb-3">
    <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center", color.replace("text-", "bg-") + "/15")}>
      <Icon className={cn("w-3.5 h-3.5", color)} />
    </div>
    <h3 className={cn("text-sm sm:text-base font-bold", color)}>{title}</h3>
  </div>
);

// ─── Account Selector ────────────────────────────────────────────────────────

interface AccountSelectorProps {
  accounts: LinkedAccount[];
  selectedAccountId: string | null;
  onSelect: (id: string) => void;
  canAddMore: boolean;
  onAddAccount: () => void;
}

const AccountSelector = ({ accounts, selectedAccountId, onSelect, canAddMore, onAddAccount }: AccountSelectorProps) => {
  if (accounts.length === 0 && canAddMore) {
    return null; // Show connection form instead
  }
  
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Linked Accounts ({accounts.length}/3)</p>
      <div className="flex flex-wrap gap-2">
        {accounts.map((acc) => (
          <button
            key={acc.account_id}
            onClick={() => onSelect(acc.account_id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg border transition-all",
              selectedAccountId === acc.account_id
                ? "bg-primary/15 border-primary text-primary"
                : "bg-secondary/50 border-border/50 hover:border-border"
            )}
            data-testid={`account-btn-${acc.account_id}`}
          >
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-3 h-3" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold">{acc.broker_name}</p>
              <p className="text-[10px] text-muted-foreground">{acc.account_number}</p>
            </div>
          </button>
        ))}
        
        {canAddMore && (
          <button
            onClick={onAddAccount}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-primary/50 text-primary hover:bg-primary/5 transition-all"
            data-testid="add-account-btn"
          >
            <Plus className="w-4 h-4" />
            <span className="text-xs font-medium">Add Account</span>
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Date Range Picker ───────────────────────────────────────────────────────

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  presets: DatePreset[];
  selectedPreset: string | null;
  onPresetSelect: (preset: DatePreset) => void;
  onCustomRange: (start: string, end: string) => void;
}

const DateRangePicker = ({ startDate, endDate, presets, selectedPreset, onPresetSelect, onCustomRange }: DateRangePickerProps) => {
  const [showCustom, setShowCustom] = useState(false);
  const [customStart, setCustomStart] = useState(startDate);
  const [customEnd, setCustomEnd] = useState(endDate);
  
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1">
        <Calendar className="w-3 h-3" /> Date Range
      </p>
      
      {/* Presets */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {presets.slice(0, 6).map((preset) => (
          <button
            key={preset.id}
            onClick={() => onPresetSelect(preset)}
            className={cn(
              "px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all",
              selectedPreset === preset.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
            )}
          >
            {preset.label}
          </button>
        ))}
        <button
          onClick={() => setShowCustom(!showCustom)}
          className={cn(
            "px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all flex items-center gap-1",
            showCustom ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
          )}
        >
          Custom
          <ChevronDown className={cn("w-3 h-3 transition-transform", showCustom && "rotate-180")} />
        </button>
      </div>
      
      {/* Custom Range */}
      {showCustom && (
        <div className="flex items-center gap-2 p-2 bg-secondary/30 rounded-lg animate-fade-in">
          <input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="flex-1 h-8 rounded border border-border bg-background text-xs px-2"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="flex-1 h-8 rounded border border-border bg-background text-xs px-2"
          />
          <button
            onClick={() => {
              onCustomRange(customStart, customEnd);
              setShowCustom(false);
            }}
            className="px-3 h-8 rounded bg-primary text-primary-foreground text-xs font-medium"
          >
            Apply
          </button>
        </div>
      )}
      
      {/* Current Range Display */}
      <p className="text-[10px] text-muted-foreground mt-1">
        Showing: {formatDate(startDate)} – {formatDate(endDate)}
      </p>
    </div>
  );
};

// ─── Daily Leakage Tracker ───────────────────────────────────────────────────

const DailyLeakageTracker = ({ data }: { data: DailyTradingData[] }) => {
  // Only show days with trades
  const tradingDays = data.filter(d => d.trades_count > 0);
  
  if (tradingDays.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        No trading data for selected period
      </div>
    );
  }
  
  return (
    <div className="overflow-x-auto -mx-1 px-1">
      <table className="w-full text-xs min-w-[600px]">
        <thead>
          <tr className="text-[10px] text-muted-foreground border-b border-border/30">
            <th className="text-left py-2 font-semibold">Date</th>
            <th className="text-center py-2 font-semibold">Trades</th>
            <th className="text-center py-2 font-semibold">W/L</th>
            <th className="text-right py-2 font-semibold">Gross P</th>
            <th className="text-right py-2 font-semibold">Gross L</th>
            <th className="text-right py-2 font-semibold">Net P/L</th>
            <th className="text-right py-2 font-semibold">Broker Cost</th>
            <th className="text-center py-2 font-semibold">Win%</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/20">
          {tradingDays.map((day) => {
            const isProfit = day.net_pnl >= 0;
            const costRatio = day.net_pnl > 0 ? (day.total_broker_cost / day.net_pnl) * 100 : 0;
            const isHighCost = costRatio > 25;
            
            return (
              <tr key={day.date} className={cn(
                "transition-colors",
                isHighCost && "bg-destructive/5"
              )}>
                <td className="py-2 font-semibold text-foreground">{formatDate(day.date)}</td>
                <td className="py-2 text-center text-muted-foreground">{day.trades_count}</td>
                <td className="py-2 text-center">
                  <span className="text-primary">{day.winning_trades}</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-destructive">{day.losing_trades}</span>
                </td>
                <td className="py-2 text-right text-primary font-medium">+${day.gross_profit.toFixed(0)}</td>
                <td className="py-2 text-right text-destructive font-medium">-${day.gross_loss.toFixed(0)}</td>
                <td className={cn("py-2 text-right font-bold", isProfit ? "text-primary" : "text-destructive")}>
                  {isProfit ? '+' : ''}{formatCurrency(day.net_pnl)}
                </td>
                <td className={cn("py-2 text-right", isHighCost ? "text-destructive" : "text-chart-yellow")}>
                  ${day.total_broker_cost.toFixed(2)}
                  {isHighCost && <span className="ml-1">⚠</span>}
                </td>
                <td className="py-2 text-center">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-bold",
                    day.win_rate >= 50 ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"
                  )}>
                    {day.win_rate}%
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-[10px] text-muted-foreground mt-2">
        Days with broker cost &gt;25% of profit are highlighted. High costs erode your edge.
      </p>
    </div>
  );
};

// ─── Connection Form ─────────────────────────────────────────────────────────

interface ConnectionFormProps {
  onConnect: (account: LinkedAccount) => void;
  accountsRemaining: number;
}

const ConnectionForm = ({ onConnect, accountsRemaining }: ConnectionFormProps) => {
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBroker, setSelectedBroker] = useState<Broker | null>(null);
  const [selectedServer, setSelectedServer] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [investorPassword, setInvestorPassword] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        const response = await brokerXrayService.getSuggestedBrokers({ page_size: 50 });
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

  const canSubmit = selectedBroker && selectedServer && accountNumber.trim().length >= 4 && investorPassword.trim().length >= 4;

  const handleSubmit = async () => {
    if (!canSubmit || !selectedBroker) return;
    setConnecting(true);
    setError(null);

    try {
      const response = await userAccountsService.linkAccount({
        userId: 'demo_user',
        brokerId: selectedBroker.id,
        brokerName: selectedBroker.name,
        server: selectedServer,
        accountNumber: accountNumber,
        investorPassword: investorPassword,
      });

      if (response.success) {
        onConnect(response.account);
      }
    } catch (err: any) {
      setError(err.message || "Connection failed. Please try again.");
    } finally {
      setConnecting(false);
    }
  };

  const inputClass = "w-full h-11 rounded-xl border border-border bg-secondary/50 text-foreground text-sm px-4 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";
  const selectClass = "w-full h-11 rounded-xl border border-border bg-secondary/50 text-foreground text-sm px-4 focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="glass-card p-5 max-w-lg mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-3 mb-5">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Link2 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Link MT5/MT4 Account</h2>
          <p className="text-xs text-muted-foreground">
            {accountsRemaining} slot{accountsRemaining !== 1 ? 's' : ''} remaining (accounts cannot be disconnected)
          </p>
        </div>
      </div>

      {/* Help Toggle */}
      <button
        onClick={() => setShowHelp(!showHelp)}
        className="w-full mb-4 flex items-center justify-between bg-chart-blue/5 border border-chart-blue/20 rounded-xl p-3 hover:bg-chart-blue/10 transition-colors"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-chart-blue" />
          <span className="text-xs font-medium text-chart-blue">How does this work?</span>
        </div>
        <ChevronRight className={cn("w-4 h-4 text-chart-blue transition-transform", showHelp && "rotate-90")} />
      </button>

      {showHelp && (
        <div className="mb-4 bg-secondary/30 border border-border/50 rounded-xl p-4 space-y-2 animate-fade-in text-xs">
          <div className="flex items-start gap-2">
            <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p><strong>Read-Only:</strong> We use your investor password which only allows viewing data.</p>
          </div>
          <div className="flex items-start gap-2">
            <Server className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p><strong>Where to find:</strong> Open MT5 → File → Login → Copy your login ID and investor password.</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded-xl p-3">
          <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
          <p className="text-xs text-destructive">{error}</p>
        </div>
      )}

      {/* Form */}
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-foreground mb-2 block">Select Broker</label>
          <select
            value={selectedBroker?.id || ""}
            onChange={(e) => {
              const broker = brokers.find(b => b.id === e.target.value);
              setSelectedBroker(broker || null);
              setSelectedServer("");
            }}
            className={selectClass}
          >
            <option value="">Choose your broker</option>
            {brokers.map(broker => (
              <option key={broker.id} value={broker.id}>
                {broker.name} ({broker.mt5_servers.length > 0 ? "MT5" : "MT4"})
              </option>
            ))}
          </select>
        </div>

        {selectedBroker && (
          <div className="animate-fade-in">
            <label className="text-xs font-semibold text-foreground mb-2 block">Select Server</label>
            <select
              value={selectedServer}
              onChange={(e) => setSelectedServer(e.target.value)}
              className={selectClass}
            >
              <option value="">Choose server</option>
              {selectedBroker.mt5_servers.map(server => (
                <option key={server} value={server}>{server} (MT5)</option>
              ))}
              {selectedBroker.mt4_servers.map(server => (
                <option key={server} value={server}>{server} (MT4)</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-foreground mb-2 block">Account Number</label>
          <input
            type="text"
            placeholder="e.g. 51234567"
            value={accountNumber}
            onChange={e => setAccountNumber(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground mb-2 block">Investor Password</label>
          <input
            type="password"
            placeholder="Your read-only password"
            value={investorPassword}
            onChange={e => setInvestorPassword(e.target.value)}
            className={inputClass}
          />
          <p className="text-[10px] text-muted-foreground mt-1">Read-only access. Cannot place trades.</p>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!canSubmit || connecting}
        className="w-full mt-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {connecting ? <><RefreshCw className="w-4 h-4 animate-spin" /> Connecting...</> : <><Link2 className="w-4 h-4" /> Link Account</>}
      </button>

      <p className="text-[10px] text-center text-muted-foreground mt-3">
        <span className="text-chart-yellow font-semibold">Demo Mode:</span> Real MT5 integration coming soon.
      </p>
    </div>
  );
};

// ─── Main Dashboard ──────────────────────────────────────────────────────────

interface DashboardProps {
  accountData: AccountDataResponse;
  onRefresh: () => void;
  loading: boolean;
}

const Dashboard = ({ accountData, onRefresh, loading }: DashboardProps) => {
  const { summary, activity_stats, behavior_snapshot, daily_data, recent_trades } = accountData;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Demo Mode Banner */}
      <div className="bg-chart-yellow/10 border border-chart-yellow/30 rounded-xl p-3 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-chart-yellow">Demo Mode Active</p>
          <p className="text-[10px] text-muted-foreground">Showing simulated data. Real MT5 integration requires MetaApi setup.</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <SectionTitle icon={BarChart2} title="Period Summary" />
          <button onClick={onRefresh} disabled={loading} className="p-1.5 rounded-lg hover:bg-muted/50">
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <StatCard 
            label="Net P/L" 
            value={formatCurrency(summary.total_pnl)} 
            highlight={summary.total_pnl >= 0 ? "green" : "red"}
            icon={TrendingUp}
          />
          <StatCard 
            label="Win Rate" 
            value={`${summary.win_rate}%`}
            highlight={summary.win_rate >= 50 ? "green" : "yellow"}
            icon={Target}
          />
          <StatCard 
            label="Total Trades" 
            value={summary.total_trades}
            sub={`${summary.trading_days} trading days`}
          />
          <StatCard 
            label="Broker Cost" 
            value={`$${summary.total_broker_cost.toFixed(2)}`}
            highlight="yellow"
            sub={summary.total_pnl > 0 ? `${summary.cost_as_percent_of_profit}% of profit` : ""}
          />
        </div>
      </div>

      {/* Daily Leakage Tracker */}
      <div className="glass-card p-4">
        <SectionTitle icon={TrendingDown} title="Daily P/L & Leakage Tracker" color="text-chart-yellow" />
        <DailyLeakageTracker data={daily_data} />
      </div>

      {/* Trading Activity */}
      <div className="glass-card p-4">
        <SectionTitle icon={Activity} title="Trading Activity" color="text-chart-blue" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <StatCard label="Avg Trades/Day" value={activity_stats.avg_trades_per_day} icon={Activity} />
          <StatCard label="Most Active Day" value={activity_stats.most_active_day} sub={`${activity_stats.most_active_day_trades} trades`} />
          <StatCard label="Most Active Hour" value={`${activity_stats.most_active_hour}:00`} sub={`${activity_stats.most_active_hour_trades} trades`} />
          <StatCard label="Most Traded" value={activity_stats.most_traded_symbol} sub={`${activity_stats.most_traded_count} trades`} />
          <StatCard label="Total Lots" value={activity_stats.total_lots} />
          <StatCard label="Avg Lot Size" value={activity_stats.avg_lot_size} />
        </div>

        {/* Session Breakdown */}
        <div className="mt-3 p-3 bg-secondary/30 rounded-xl">
          <p className="text-xs font-semibold text-muted-foreground mb-2">Session Breakdown</p>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-chart-purple" />
              <span className="text-muted-foreground">Asian:</span>
              <span className="font-medium">{activity_stats.asian_session_trades}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-chart-blue" />
              <span className="text-muted-foreground">London:</span>
              <span className="font-medium">{activity_stats.london_session_trades}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-chart-yellow" />
              <span className="text-muted-foreground">NY:</span>
              <span className="font-medium">{activity_stats.ny_session_trades}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Behavior Snapshot */}
      <div className="glass-card p-4">
        <SectionTitle icon={Zap} title="Behavior Snapshot" color="text-chart-purple" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-3">
          <StatCard 
            label="Max Win Streak" 
            value={`${behavior_snapshot.max_win_streak} trades`}
            highlight="green"
            icon={Flame}
          />
          <StatCard 
            label="Max Loss Streak" 
            value={`${behavior_snapshot.max_loss_streak} trades`}
            highlight="red"
            icon={AlertCircle}
          />
          <StatCard 
            label="Avg Holding Time" 
            value={formatTime(behavior_snapshot.avg_holding_time_mins)}
            icon={Clock}
          />
          <StatCard 
            label="Hold Time (Wins)" 
            value={formatTime(behavior_snapshot.avg_holding_time_winners)}
            highlight="green"
          />
          <StatCard 
            label="Hold Time (Losses)" 
            value={formatTime(behavior_snapshot.avg_holding_time_losers)}
            highlight={behavior_snapshot.avg_holding_time_losers > behavior_snapshot.avg_holding_time_winners ? "red" : undefined}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <StatCard label="Avg Win" value={formatCurrency(behavior_snapshot.avg_win_amount)} highlight="green" />
          <StatCard label="Avg Loss" value={formatCurrency(behavior_snapshot.avg_loss_amount)} highlight="red" />
          <StatCard label="Profit Factor" value={behavior_snapshot.profit_factor} highlight={behavior_snapshot.profit_factor >= 1.5 ? "green" : "yellow"} />
          <StatCard label="Risk:Reward" value={`1:${behavior_snapshot.risk_reward_ratio}`} />
        </div>

        {/* Warnings */}
        {behavior_snapshot.warnings.length > 0 && (
          <div className="space-y-2">
            {behavior_snapshot.warnings.map((warning, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 bg-chart-yellow/5 border border-chart-yellow/20 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-chart-yellow shrink-0 mt-0.5" />
                <p className="text-xs text-foreground/90">{warning}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Trades */}
      <div className="glass-card p-4">
        <SectionTitle icon={Activity} title="Recent Trades" />
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-xs min-w-[500px]">
            <thead>
              <tr className="text-[10px] text-muted-foreground border-b border-border/30">
                <th className="text-left py-2">Ticket</th>
                <th className="text-left py-2">Symbol</th>
                <th className="text-center py-2">Type</th>
                <th className="text-right py-2">Volume</th>
                <th className="text-right py-2">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {recent_trades.slice(0, 10).map((trade) => (
                <tr key={trade.ticket}>
                  <td className="py-2 text-muted-foreground">{trade.ticket}</td>
                  <td className="py-2 font-medium">{trade.symbol}</td>
                  <td className="py-2 text-center">
                    <span className={cn(
                      "px-1.5 py-0.5 rounded text-[9px] font-bold",
                      trade.type === "BUY" ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"
                    )}>
                      {trade.type}
                    </span>
                  </td>
                  <td className="py-2 text-right text-muted-foreground">{trade.volume}</td>
                  <td className={cn("py-2 text-right font-medium", trade.profit >= 0 ? "text-primary" : "text-destructive")}>
                    {trade.profit >= 0 ? '+' : ''}{formatCurrency(trade.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const MyBrokerXRay = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountData, setAccountData] = useState<AccountDataResponse | null>(null);
  const [presets, setPresets] = useState<DatePreset[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>("last_30");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Fetch profile and presets
  useEffect(() => {
    const init = async () => {
      try {
        const [profileData, presetsData] = await Promise.all([
          userAccountsService.getProfile('demo_user'),
          userAccountsService.getDatePresets()
        ]);
        
        setProfile(profileData);
        setPresets(presetsData.presets);
        
        // Set default date range to last 30 days
        const last30 = presetsData.presets.find(p => p.id === 'last_30');
        if (last30) {
          setDateRange({ start: last30.start_date, end: last30.end_date });
        }
        
        // Select first account if available
        if (profileData.accounts.length > 0) {
          setSelectedAccountId(profileData.accounts[0].account_id);
        }
      } catch (err) {
        console.error("Failed to initialize:", err);
      } finally {
        setLoading(false);
      }
    };
    
    init();
  }, []);

  // Fetch account data when selection or date changes
  useEffect(() => {
    if (!selectedAccountId || !dateRange.start || !dateRange.end) return;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await userAccountsService.getAccountData({
          accountId: selectedAccountId,
          startDate: dateRange.start,
          endDate: dateRange.end,
          userId: 'demo_user'
        });
        setAccountData(data);
      } catch (err) {
        console.error("Failed to fetch account data:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [selectedAccountId, dateRange]);

  const handlePresetSelect = (preset: DatePreset) => {
    setSelectedPreset(preset.id);
    setDateRange({ start: preset.start_date, end: preset.end_date });
  };

  const handleCustomRange = (start: string, end: string) => {
    setSelectedPreset("custom");
    setDateRange({ start, end });
  };

  const handleAccountLinked = (account: LinkedAccount) => {
    if (profile) {
      setProfile({
        ...profile,
        accounts: [...profile.accounts, account],
        accounts_count: profile.accounts_count + 1,
        can_add_more: profile.accounts_count + 1 < profile.max_accounts
      });
      setSelectedAccountId(account.account_id);
      setShowAddForm(false);
    }
  };

  const handleRefresh = () => {
    if (selectedAccountId && dateRange.start && dateRange.end) {
      userAccountsService.getAccountData({
        accountId: selectedAccountId,
        startDate: dateRange.start,
        endDate: dateRange.end,
        userId: 'demo_user'
      }).then(setAccountData);
    }
  };

  // Show loading
  if (loading && !profile) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Show connection form if no accounts or user wants to add
  if (!profile || profile.accounts.length === 0 || showAddForm) {
    return (
      <div className="pb-20 lg:pb-4">
        {profile && profile.accounts.length > 0 && (
          <button
            onClick={() => setShowAddForm(false)}
            className="mb-4 text-sm text-primary hover:underline"
          >
            ← Back to Dashboard
          </button>
        )}
        <ConnectionForm 
          onConnect={handleAccountLinked}
          accountsRemaining={profile?.can_add_more ? profile.max_accounts - profile.accounts_count : 3}
        />
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-4">
      {/* Account Selector */}
      <AccountSelector
        accounts={profile.accounts}
        selectedAccountId={selectedAccountId}
        onSelect={setSelectedAccountId}
        canAddMore={profile.can_add_more}
        onAddAccount={() => setShowAddForm(true)}
      />

      {/* Date Range Picker */}
      {selectedAccountId && (
        <DateRangePicker
          startDate={dateRange.start}
          endDate={dateRange.end}
          presets={presets}
          selectedPreset={selectedPreset}
          onPresetSelect={handlePresetSelect}
          onCustomRange={handleCustomRange}
        />
      )}

      {/* Dashboard */}
      {accountData && (
        <Dashboard 
          accountData={accountData}
          onRefresh={handleRefresh}
          loading={loading}
        />
      )}
    </div>
  );
};

export default MyBrokerXRay;
