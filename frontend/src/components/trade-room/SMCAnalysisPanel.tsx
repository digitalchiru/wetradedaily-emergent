import { ScrollArea } from "@/components/ui/scroll-area";
import MarketStructure from "./MarketStructure";
import LiquidityMap from "./LiquidityMap";
import InstitutionalZones from "./InstitutionalZones";
import FairValueGaps from "./FairValueGaps";
import PremiumDiscount from "./PremiumDiscount";

const SMCAnalysisPanel = () => {
  return (
    <div className="flex h-full flex-col border-l border-border bg-card/40">
      <div className="border-b border-border p-3">
        <h2 className="text-sm font-semibold text-foreground">Smart Money Analysis</h2>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          <MarketStructure />
          <LiquidityMap />
          <InstitutionalZones />
          <FairValueGaps />
          <PremiumDiscount />
        </div>
      </ScrollArea>
    </div>
  );
};

export default SMCAnalysisPanel;
