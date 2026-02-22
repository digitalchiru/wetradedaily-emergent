import { useState } from "react";
import { Search, LineChart, Users, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AppSidebar } from "@/components/shared/AppSidebar";
import SuggestedBrokers from "@/components/broker-xray/SuggestedBrokers";
import MyBrokerXRay from "@/components/broker-xray/MyBrokerXRay";
import TradeCommunity from "@/components/broker-xray/TradeCommunity";

type TabType = "suggested" | "myxray" | "community";

const tabs = [
  { id: "suggested" as const, label: "Suggested Brokers", icon: Search },
  { id: "myxray" as const, label: "My Broker X-Ray", icon: LineChart },
  { id: "community" as const, label: "Trade Community", icon: Users },
];

const BrokerXray = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("suggested");
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-3 sm:px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-muted/50 transition-colors"
              data-testid="sidebar-toggle"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div 
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate('/')}
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">W</span>
              </div>
              <span className="font-semibold hidden sm:block">Broker X-Ray</span>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="px-3 sm:px-4 pb-2">
          <div className="flex gap-1 sm:gap-2 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                  data-testid={`tab-${tab.id}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="p-3 sm:p-4">
        {activeTab === "suggested" && <SuggestedBrokers />}
        {activeTab === "myxray" && <MyBrokerXRay />}
        {activeTab === "community" && <TradeCommunity />}
      </main>
    </div>
  );
};

export default BrokerXray;
