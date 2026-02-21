import { useState } from "react";
import { ChevronUp, ChevronDown, TrendingUp, Droplets, Building2, BarChart3, Percent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import MarketStructure from "./MarketStructure";
import LiquidityMap from "./LiquidityMap";
import InstitutionalZones from "./InstitutionalZones";
import FairValueGaps from "./FairValueGaps";
import PremiumDiscount from "./PremiumDiscount";

type Tab = "structure" | "liquidity" | "zones" | "fvg" | "premium";

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "structure", label: "Structure", icon: <TrendingUp className="h-3.5 w-3.5" /> },
  { id: "liquidity", label: "Liquidity", icon: <Droplets className="h-3.5 w-3.5" /> },
  { id: "zones", label: "Zones", icon: <Building2 className="h-3.5 w-3.5" /> },
  { id: "fvg", label: "FVG", icon: <BarChart3 className="h-3.5 w-3.5" /> },
  { id: "premium", label: "P/D", icon: <Percent className="h-3.5 w-3.5" /> },
];

const MobileSMCPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("structure");

  const renderContent = () => {
    switch (activeTab) {
      case "structure": return <MarketStructure />;
      case "liquidity": return <LiquidityMap />;
      case "zones": return <InstitutionalZones />;
      case "fvg": return <FairValueGaps />;
      case "premium": return <PremiumDiscount />;
    }
  };

  return (
    <div className="border-t border-border bg-card/60">
      {/* Toggle bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-3 py-2 hover:bg-secondary/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          {tabs.map((t) => (
            <span key={t.id} className="text-muted-foreground">{t.icon}</span>
          ))}
          <span className="text-xs font-semibold text-foreground ml-1">SMC Analysis</span>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 text-bullish bg-bullish/15">
            Bullish
          </Badge>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground text-xs">
          {isOpen ? "Close" : "Open"}
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </div>
      </button>

      {isOpen && (
        <>
          {/* Tab bar */}
          <div className="flex border-t border-border">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] transition-colors ${
                  activeTab === t.id
                    ? "text-primary border-b-2 border-primary bg-primary/5"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <ScrollArea className="h-[300px] md:h-[350px]">
            <div className="p-3">
              {renderContent()}
            </div>
          </ScrollArea>
        </>
      )}
    </div>
  );
};

export default MobileSMCPanel;
