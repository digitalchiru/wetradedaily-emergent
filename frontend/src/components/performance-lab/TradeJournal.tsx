import { useState } from "react";
import { Save, ChevronLeft, Globe, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { mockTrades, defaultChecklist, type Trade, type JournalEntry } from "@/data/performanceLabData";

const TradeJournal = () => {
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"All" | "Journaled" | "Pending">("All");
  const [journals, setJournals] = useState<Record<string, JournalEntry>>({});
  const [currentEntry, setCurrentEntry] = useState<Partial<JournalEntry>>({
    preMarketAnalysis: "",
    postTradeReview: "",
    emotions: "",
    lessonLearned: "",
    rating: 3,
    checklist: Object.fromEntries(defaultChecklist.map((c) => [c, false])),
  });

  const trades = mockTrades.map((t) => ({
    ...t,
    status: journals[t.id] ? ("JOURNALED" as const) : ("NEW" as const),
  }));

  const filteredTrades = trades.filter((t) => {
    if (filter === "Journaled") return t.status === "JOURNALED";
    if (filter === "Pending") return t.status === "NEW";
    return true;
  });

  const selectedTrade = trades.find((t) => t.id === selectedTradeId);

  const handleSave = () => {
    if (!selectedTradeId) return;
    setJournals((prev) => ({
      ...prev,
      [selectedTradeId]: currentEntry as JournalEntry,
    }));
  };

  const selectTrade = (trade: Trade) => {
    setSelectedTradeId(trade.id);
    if (journals[trade.id]) {
      setCurrentEntry(journals[trade.id]);
    } else {
      setCurrentEntry({
        preMarketAnalysis: "",
        postTradeReview: "",
        emotions: "",
        lessonLearned: "",
        rating: 3,
        checklist: Object.fromEntries(defaultChecklist.map((c) => [c, false])),
      });
    }
  };

  const ratingColor = (val: number) => {
    if (val <= 1) return "from-red-500 to-red-400";
    if (val <= 2) return "from-orange-500 to-orange-400";
    if (val === 3) return "from-yellow-500 to-yellow-400";
    if (val <= 4) return "from-lime-500 to-lime-400";
    return "from-green-500 to-green-400";
  };

  // Mobile: show list or detail
  const showDetail = !!selectedTradeId;

  return (
    <div className="flex flex-col lg:flex-row gap-3 min-h-[500px]">
      {/* Trade List Panel */}
      <div className={`lg:w-[300px] xl:w-[320px] shrink-0 flex flex-col ${showDetail ? "hidden lg:flex" : "flex"}`}>
        <div className="glass-card rounded-xl p-3.5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">Trade Journal</h3>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] bg-secondary/60 text-muted-foreground px-2 py-0.5 rounded-full">
                {trades.length} entries
              </span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-1 mb-3">
            {(["All", "Journaled", "Pending"] as const).map((f) => {
              const count = f === "All" ? trades.length : f === "Journaled" ? Object.keys(journals).length : trades.length - Object.keys(journals).length;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-[10px] px-2.5 py-1 rounded-full transition-colors ${
                    filter === f ? "bg-primary/15 text-primary font-medium" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f} <span className="opacity-60">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Trade List */}
          <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin max-h-[400px] lg:max-h-[600px]">
            {filteredTrades.map((trade) => (
              <button
                key={trade.id}
                onClick={() => selectTrade(trade)}
                className={`w-full text-left rounded-lg p-3 transition-all border ${
                  selectedTradeId === trade.id
                    ? "bg-primary/10 border-primary/30"
                    : "bg-secondary/20 border-border/30 hover:bg-secondary/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs font-semibold text-foreground">{trade.symbol}</span>
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                    trade.status === "JOURNALED" ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                  }`}>
                    {trade.status === "JOURNALED" ? "✓" : "NEW"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className={trade.direction === "Long" ? "text-primary" : "text-loss"}>{trade.direction}</span>
                  <span className="text-muted-foreground">${trade.entryPrice}</span>
                  <span className={`font-mono-data font-semibold ${trade.pnl >= 0 ? "text-primary" : "text-loss"}`}>
                    {trade.pnl >= 0 ? "+" : ""}${trade.pnl.toFixed(2)}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">{trade.openTime}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Journal Detail Panel */}
      <div className={`flex-1 ${!showDetail ? "hidden lg:block" : ""}`}>
        {selectedTrade ? (
          <div className="glass-card rounded-xl p-4 sm:p-5 space-y-4">
            {/* Mobile back button */}
            <div className="flex items-center justify-between lg:hidden mb-2">
              <button onClick={() => setSelectedTradeId(null)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                <ChevronLeft className="w-4 h-4" /> Back to trades
              </button>
            </div>

            {/* Trade Header */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Globe className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-bold text-foreground">{selectedTrade.symbol}</h2>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                selectedTrade.pnl >= 0 ? "bg-primary/15 text-primary" : "bg-loss/15 text-loss"
              }`}>
                {selectedTrade.pnl >= 0 ? "WINNER" : "LOSER"}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span className={selectedTrade.direction === "Long" ? "text-primary" : "text-loss"}>{selectedTrade.direction}</span>
              <span>Entry ${selectedTrade.entryPrice}</span>
              <span>Exit ${selectedTrade.exitPrice}</span>
              <span>Size {selectedTrade.lotSize}</span>
              <span>{selectedTrade.openTime}</span>
            </div>

            {/* P&L Summary Bar */}
            <div className="flex items-center gap-4 sm:gap-6 bg-secondary/30 rounded-lg p-3 border border-border/30">
              {[
                { label: "ENTRY", val: `$${selectedTrade.entryPrice}` },
                { label: "EXIT", val: `$${selectedTrade.exitPrice}` },
                { label: "P&L", val: `${selectedTrade.pnl >= 0 ? "+" : ""}$${selectedTrade.pnl.toFixed(2)}`, cls: selectedTrade.pnl >= 0 ? "text-primary" : "text-loss" },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{item.label}</p>
                  <p className={`text-sm font-mono-data font-bold ${item.cls || "text-foreground"}`}>{item.val}</p>
                </div>
              ))}
            </div>

            {/* Checklist */}
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Pre-Trade Checklist</p>
              <div className="flex flex-wrap gap-2">
                {defaultChecklist.map((item) => (
                  <label key={item} className="flex items-center gap-2 bg-secondary/30 rounded-lg px-3 py-2 border border-border/30 cursor-pointer hover:bg-secondary/50 transition-colors">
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
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Pre-Market Analysis</label>
                <Textarea
                  value={currentEntry.preMarketAnalysis || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, preMarketAnalysis: e.target.value }))}
                  placeholder="What was your analysis before entering?"
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Post-Trade Review</label>
                <Textarea
                  value={currentEntry.postTradeReview || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, postTradeReview: e.target.value }))}
                  placeholder="What happened? Did the trade go as planned?"
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Emotions During Trade</label>
                <Textarea
                  value={currentEntry.emotions || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, emotions: e.target.value }))}
                  placeholder="Fear, greed, confidence, anxiety..."
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Lesson Learned</label>
                <Textarea
                  value={currentEntry.lessonLearned || ""}
                  onChange={(e) => setCurrentEntry((p) => ({ ...p, lessonLearned: e.target.value }))}
                  placeholder="Key takeaway from this trade..."
                  className="text-xs bg-secondary/30 border-border/40 min-h-[80px] resize-none"
                />
              </div>
            </div>

            {/* Rating Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Trade Rating</label>
                <div className={`text-sm font-mono-data font-bold bg-gradient-to-r ${ratingColor(currentEntry.rating || 3)} bg-clip-text text-transparent`}>
                  {currentEntry.rating || 3}/5
                </div>
              </div>
              <div className="relative">
                <div className="absolute inset-0 h-2 top-[10px] rounded-full bg-gradient-to-r from-red-500/30 via-yellow-500/30 to-green-500/30" />
                <Slider
                  value={[currentEntry.rating || 3]}
                  onValueChange={([v]) => setCurrentEntry((p) => ({ ...p, rating: v }))}
                  min={1}
                  max={5}
                  step={1}
                  className="relative z-10 [&_[role=slider]]:border-2 [&_[role=slider]]:border-foreground"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[9px] text-loss">Poor</span>
                  <span className="text-[9px] text-warn">Okay</span>
                  <span className="text-[9px] text-primary">Great</span>
                </div>
              </div>
            </div>

            <Button onClick={handleSave} className="w-full sm:w-auto h-9 text-xs font-semibold gap-1.5">
              <Save className="w-3.5 h-3.5" />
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
