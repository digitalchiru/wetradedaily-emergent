import { useState } from "react";
import TopNavBar from "@/components/trade-room/TopNavBar";
import TickerBar from "@/components/trade-room/TickerBar";
import WatchlistSidebar from "@/components/trade-room/WatchlistSidebar";
import ChartArea from "@/components/trade-room/ChartArea";
import SMCAnalysisPanel from "@/components/trade-room/SMCAnalysisPanel";
import MobileSMCPanel from "@/components/trade-room/MobileSMCPanel";
import { smcContextBadges } from "@/data/tradeRoomData";

const TradeRoom = () => {
  const [selectedAsset, setSelectedAsset] = useState("BTCUSDT");
  const [timeframe, setTimeframe] = useState("1H");

  return (
    <div className="flex h-screen flex-col bg-background">
      <TopNavBar />
      <TickerBar />

      {/* Mobile/Tablet: SMC context badges bar */}
      <div className="flex xl:hidden items-center gap-2 overflow-x-auto border-b border-border/40 px-3 py-1.5 no-scrollbar">
        <span className="text-xs font-bold text-foreground shrink-0">{selectedAsset}</span>
        {smcContextBadges.map((b) => (
          <span
            key={b.label}
            className={`shrink-0 text-[10px] px-2 py-0.5 rounded-md bg-secondary/40 border border-border/30 ${
              b.color === "bullish" ? "text-bullish" : b.color === "warning" ? "text-warning" : "text-muted-foreground"
            }`}
          >
            <span className="text-muted-foreground/70">{b.label}</span>{" "}
            <span className="font-medium">{b.value}</span>
          </span>
        ))}
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Watchlist Sidebar - hidden on mobile, visible on tablet+ */}
        <div className="hidden md:flex w-[200px] lg:w-[240px] shrink-0">
          <WatchlistSidebar selected={selectedAsset} onSelect={setSelectedAsset} />
        </div>

        {/* Chart + Mobile SMC */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Chart Area with border */}
          <div className="flex-1 min-h-0 border border-border/60 m-1 rounded-lg overflow-hidden">
            <ChartArea symbol={selectedAsset} timeframe={timeframe} onTimeframeChange={setTimeframe} />
          </div>

          {/* Mobile/Tablet collapsible SMC panel */}
          <div className="xl:hidden">
            <MobileSMCPanel />
          </div>
        </div>

        {/* SMC Analysis Panel - desktop only */}
        <div className="hidden xl:flex w-[280px] shrink-0">
          <SMCAnalysisPanel />
        </div>
      </div>
    </div>
  );
};

export default TradeRoom;
