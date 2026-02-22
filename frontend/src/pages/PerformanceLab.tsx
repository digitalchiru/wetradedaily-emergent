import { useState } from "react";
import { FlaskConical, LayoutDashboard, ShieldAlert, BookOpen, Sparkles } from "lucide-react";
import TickerBar from "@/components/trade-room/TickerBar";
import AccountSync from "@/components/performance-lab/AccountSync";
import PerformanceDashboard from "@/components/performance-lab/PerformanceDashboard";
import RiskAnalytics from "@/components/performance-lab/RiskAnalytics";
import TradeJournal from "@/components/performance-lab/TradeJournal";
import AIInsights from "@/components/performance-lab/AIInsights";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "risk", label: "Risk", icon: ShieldAlert },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "insights", label: "Insights", icon: Sparkles },
] as const;

type TabId = (typeof tabs)[number]["id"];

const PerformanceLab = () => {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [isConnected, setIsConnected] = useState(false);

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-foreground">Performance Lab</h1>
              <p className="text-[11px] text-muted-foreground">Measure. Improve. Stabilize.</p>
            </div>
          </div>

          {/* Account Sync */}
          <AccountSync isConnected={isConnected} onConnect={() => setIsConnected(true)} />

          {/* Tabs */}
          {isConnected && (
            <>
              <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all touch-target ${
                      activeTab === tab.id
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === "overview" && <PerformanceDashboard />}
              {activeTab === "risk" && <RiskAnalytics />}
              {activeTab === "journal" && <TradeJournal />}
              {activeTab === "insights" && <AIInsights />}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PerformanceLab;
