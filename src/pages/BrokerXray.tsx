import { useState } from "react";
import { Search, Shield, Users } from "lucide-react";
import TickerBar from "@/components/trade-room/TickerBar";
import SuggestedBrokers from "@/components/broker-xray/SuggestedBrokers";
import MyBrokerXRay from "@/components/broker-xray/MyBrokerXRay";
import TradeCommunity from "@/components/broker-xray/TradeCommunity";

const tabs = [
  { id: "suggested", label: "Suggested Brokers", icon: Search },
  { id: "myxray", label: "My Broker X-Ray", icon: Shield },
  { id: "community", label: "Trade Community", icon: Users },
];

const BrokerXray = () => {
  const [activeTab, setActiveTab] = useState("suggested");

  return (
    <div className="flex h-screen flex-col bg-background">
      <TickerBar />
      <div className="flex-1 overflow-y-auto px-3 md:px-5 pt-3 md:pt-4 pb-2">
        {/* Sub Navigation */}
        <div className="flex items-center gap-1 mb-4 md:mb-5 bg-card/40 backdrop-blur-sm p-1 rounded-xl border border-border overflow-x-auto scrollbar-thin w-full md:w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-5 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "suggested" && <SuggestedBrokers />}
        {activeTab === "myxray" && <MyBrokerXRay />}
        {activeTab === "community" && <TradeCommunity />}
      </div>
    </div>
  );
};

export default BrokerXray;
