import { useState } from "react";
import TickerBar from "@/components/trade-room/TickerBar";
import WatchlistSidebar from "@/components/trade-room/WatchlistSidebar";
import ChartArea from "@/components/trade-room/ChartArea";
import SMCAnalysisPanel from "@/components/trade-room/SMCAnalysisPanel";

const TradeRoom = () => {
  const [selectedAsset, setSelectedAsset] = useState("BTCUSDT");
  const [timeframe, setTimeframe] = useState("1H");

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />
      <div className="flex flex-1 min-h-0">
        {/* Watchlist Sidebar */}
        <div className="hidden lg:flex w-[240px] shrink-0">
          <WatchlistSidebar selected={selectedAsset} onSelect={setSelectedAsset} />
        </div>

        {/* Chart Area */}
        <div className="flex-1 min-w-0">
          <ChartArea symbol={selectedAsset} timeframe={timeframe} onTimeframeChange={setTimeframe} />
        </div>

        {/* SMC Analysis Panel */}
        <div className="hidden xl:flex w-[280px] shrink-0">
          <SMCAnalysisPanel />
        </div>
      </div>
    </div>
  );
};

export default TradeRoom;
