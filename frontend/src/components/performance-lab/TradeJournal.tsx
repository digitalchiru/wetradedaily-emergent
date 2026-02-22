import { useState, useEffect } from "react";
import { Save, ChevronLeft, Globe, Tag, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import type { Trade, JournalEntry } from "@/data/performanceLabData";
import { defaultChecklist, setupTypes } from "@/data/performanceLabData";
import performanceLabService from "@/services/performanceLab";

interface TradeJournalProps {
  isConnected: boolean;
}

const TradeJournal = ({ isConnected }: TradeJournalProps) => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [journals, setJournals] = useState<Record<string, JournalEntry>>({});
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"All" | "Journaled" | "Pending">("All");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [currentEntry, setCurrentEntry] = useState<Partial<JournalEntry>>({
    pre_market_analysis: "",
    post_trade_review: "",
    emotions_during_trade: "",
    lesson_learned: "",
    trade_rating: 3,
    checklist: Object.fromEntries(defaultChecklist.map((c) => [c, false])),
    setup_type: "",
    tags: [],
  });

  useEffect(() => {
    if (isConnected) {
      loadTrades();
    }
  }, [isConnected]);

  const loadTrades = async () => {
    try {
      setIsLoading(true);
      const response = await performanceLabService.getTrades(1, 50);
      setTrades(response.trades);
    } catch (error) {
      console.error("Failed to load trades:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTrades = trades.filter((t) => {
    const isJournaled = t.journal_status === "JOURNALED" || journals[t.id];
    if (filter === "Journaled") return isJournaled;
    if (filter === "Pending") return !isJournaled;
    return true;
  });

  const selectedTrade = trades.find((t) => t.id === selectedTradeId);
  
  const journaledCount = trades.filter(t => t.journal_status === "JOURNALED" || journals[t.id]).length;
  const pendingCount = trades.length - journaledCount;

  const selectTrade = async (trade: Trade) => {
    setSelectedTradeId(trade.id);
    
    // Check if we have a cached journal entry
    if (journals[trade.id]) {
      setCurrentEntry(journals[trade.id]);
      return;
    }
    
    // Try to load from API
    try {
      const entry = await performanceLabService.getJournalEntry(trade.id);
      if (entry) {
        setJournals(prev => ({ ...prev, [trade.id]: entry }));
        setCurrentEntry(entry);
        return;
      }
    } catch (error) {
      // No existing entry
    }
    
    // Reset to default
    setCurrentEntry({
      pre_market_analysis: "",
      post_trade_review: "",
      emotions_during_trade: "",
      lesson_learned: "",
      trade_rating: 3,
      checklist: Object.fromEntries(defaultChecklist.map((c) => [c, false])),
      setup_type: "",
      tags: [],
    });
  };

  const handleSave = async () => {
    if (!selectedTradeId) return;
    
    try {
      setIsSaving(true);
      const saved = await performanceLabService.saveJournalEntry({
        trade_id: selectedTradeId,
        ...currentEntry as Omit<JournalEntry, "id" | "created_at" | "updated_at">,
      });
      
      setJournals(prev => ({ ...prev, [selectedTradeId]: saved }));
      
      // Update trade status locally
      setTrades(prev => prev.map(t => 
        t.id === selectedTradeId ? { ...t, journal_status: "JOURNALED" as const } : t
      ));
      
      toast.success("Journal entry saved successfully");
    } catch (error) {
      toast.error("Failed to save journal entry");
    } finally {
      setIsSaving(false);
    }
  };

  const ratingColor = (val: number) => {
    if (val <= 1) return "from-red-500 to-red-400";
    if (val <= 2) return "from-orange-500 to-orange-400";
    if (val === 3) return "from-yellow-500 to-yellow-400";
    if (val <= 4) return "from-lime-500 to-lime-400";
    return "from-green-500 to-green-400";
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric", 
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Mobile: show list or detail
  const showDetail = !!selectedTradeId;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-center">
        <Tag className="w-10 h-10 text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground">Connect your MT5 account to start journaling</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-3 min-h-[500px]" data-testid="trade-journal">
      {/* Trade List Panel */}
      <div className={`lg:w-[300px] xl:w-[320px] shrink-0 flex flex-col ${showDetail ? "hidden lg:flex" : "flex"}`}>
        <div className="glass-card rounded-xl p-3.5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">Trade Journal</h3>
            <span className="text-[10px] bg-secondary/60 text-muted-foreground px-2 py-0.5 rounded-full">
              {trades.length} entries
            </span>
          </div>

          {/* Filters */}
          <div className="flex gap-1 mb-3">
            {(["All", "Journaled", "Pending"] as const).map((f) => {
              const count = f === "All" ? trades.length : f === "Journaled" ? journaledCount : pendingCount;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-[10px] px-2.5 py-1 rounded-full transition-colors ${
                    filter === f 
                      ? "bg-primary/15 text-primary font-medium" 
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`filter-${f.toLowerCase()}`}
                >
                  {f} <span className="opacity-60">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Trade List */}
          <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin max-h-[400px] lg:max-h-[600px]">
            {filteredTrades.map((trade) => {
              const isJournaled = trade.journal_status === "JOURNALED" || journals[trade.id];
              return (
                <button
                  key={trade.id}
                  onClick={() => selectTrade(trade)}
                  className={`w-full text-left rounded-lg p-3 transition-all border ${
                    selectedTradeId === trade.id
                      ? "bg-primary/10 border-primary/30"
                      : "bg-secondary/20 border-border/30 hover:bg-secondary/40"
                  }`}
                  data-testid={`trade-item-${trade.id}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-xs font-semibold text-foreground">{trade.symbol}</span>
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                      isJournaled 
                        ? "bg-primary/15 text-primary" 
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {isJournaled ? "✓" : "NEW"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className={trade.direction === "buy" ? "text-primary" : "text-loss"}>
                      {trade.direction === "buy" ? "Long" : "Short"}
                    </span>
                    <span className="text-muted-foreground">${trade.entry_price}</span>
                    <span className={`font-mono font-semibold ${trade.profit >= 0 ? "text-primary" : "text-loss"}`}>
                      {trade.profit >= 0 ? "+" : ""}${trade.profit.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{formatDate(trade.open_time)}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Journal Detail Panel */}
      <div className={`flex-1 ${!showDetail ? "hidden lg:block" : ""}`}>
        {selectedTrade ? (
          <div className="glass-card rounded-xl p-4 sm:p-5 space-y-4" data-testid="journal-detail">
            {/* Mobile back button */}
            <div className="flex items-center justify-between lg:hidden mb-2">
              <button 
                onClick={() => setSelectedTradeId(null)} 
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="w-4 h-4" /> Back to trades
              </button>
            </div>

            {/* Trade Header */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Globe className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-bold text-foreground">{selectedTrade.symbol}</h2>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                selectedTrade.profit >= 0 ? "bg-primary/15 text-primary" : "bg-loss/15 text-loss"
              }`}>
                {selectedTrade.profit >= 0 ? "WINNER" : "LOSER"}
              </span>
            </div>
            
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span className={selectedTrade.direction === "buy" ? "text-primary" : "text-loss"}>
                {selectedTrade.direction === "buy" ? "Long" : "Short"}
              </span>
              <span>Entry ${selectedTrade.entry_price}</span>
              <span>Exit ${selectedTrade.exit_price}</span>
              <span>Size {selectedTrade.lot_size}</span>
              <span>{formatDate(selectedTrade.open_time)}</span>
            </div>

            {/* P&L Summary Bar */}
            <div className="flex items-center gap-4 sm:gap-6 bg-secondary/30 rounded-lg p-3 border border-border/30">
              {[
                { label: "ENTRY", val: `$${selectedTrade.entry_price}` },
                { label: "EXIT", val: `$${selectedTrade.exit_price}` },
                { 
                  label: "P&L", 
                  val: `${selectedTrade.profit >= 0 ? "+" : ""}$${selectedTrade.profit.toFixed(2)}`, 
                  cls: selectedTrade.profit >= 0 ? "text-primary" : "text-loss" 
                },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{item.label}</p>
                  <p className={`text-sm font-mono font-bold ${item.cls || "text-foreground"}`}>{item.val}</p>
                </div>
              ))}
            </div>

            {/* Pre-Trade Checklist */}
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Pre-Trade Checklist</p>
              <div className="flex flex-wrap gap-2">
                {defaultChecklist.map((item) => (
                  <label 
                    key={item} 
                    className="flex items-center gap-2 bg-secondary/30 rounded-lg px-3 py-2 border border-border/30 cursor-pointer hover:bg-secondary/50 transition-colors"
                  >
                    <Checkbox
                      checked={currentEntry.checklist?.[item] || false}
                      onCheckedChange={(checked) =>
                        setCurrentEntry((prev) => ({
                          ...prev,
                          checklist: { ...prev.checklist, [item]: !!checked },
                        }))
                      }
                    />
                    <span className="text-[11px] text-foreground">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Journal Fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Pre-Market Analysis
                </label>
                <Textarea
                  value={currentEntry.pre_market_analysis || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, pre_market_analysis: e.target.value }))}
                  placeholder="What was your analysis before entering?"
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                  data-testid="pre-market-analysis"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Post-Trade Review
                </label>
                <Textarea
                  value={currentEntry.post_trade_review || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, post_trade_review: e.target.value }))}
                  placeholder="What happened? Did the trade go as planned?"
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                  data-testid="post-trade-review"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Emotions During Trade
                </label>
                <Textarea
                  value={currentEntry.emotions_during_trade || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, emotions_during_trade: e.target.value }))}
                  placeholder="Fear, greed, confidence, anxiety..."
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                  data-testid="emotions-input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Lesson Learned
                </label>
                <Textarea
                  value={currentEntry.lesson_learned || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, lesson_learned: e.target.value }))}
                  placeholder="Key takeaway from this trade..."
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                  data-testid="lesson-learned"
                />
              </div>
            </div>

            {/* Rating Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Trade Rating</label>
                <div className={`text-sm font-mono font-bold bg-gradient-to-r ${ratingColor(currentEntry.trade_rating || 3)} bg-clip-text text-transparent`}>
                  {currentEntry.trade_rating || 3}/5
                </div>
              </div>
              <div className="relative">
                <div className="absolute inset-0 h-2 top-[10px] rounded-full bg-gradient-to-r from-red-500/30 via-yellow-500/30 to-green-500/30" />
                <Slider
                  value={[currentEntry.trade_rating || 3]}
                  onValueChange={([v]) => setCurrentEntry((p) => ({ ...p, trade_rating: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="relative z-10 [&_[role=slider]]:border-2 [&_[role=slider]]:border-foreground"
                  data-testid="trade-rating-slider"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[9px] text-loss">Poor</span>
                  <span className="text-[9px] text-warn">Okay</span>
                  <span className="text-[9px] text-primary">Great</span>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="w-full sm:w-auto h-9 text-xs font-semibold gap-1.5"
              data-testid="save-journal-button"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save Journal Entry
            </Button>
          </div>
        ) : (
          <div className="hidden lg:flex glass-card rounded-xl p-8 items-center justify-center h-full">
            <div className="text-center space-y-2">
              <Tag className="w-8 h-8 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">Select a trade to begin journaling</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeJournal;
