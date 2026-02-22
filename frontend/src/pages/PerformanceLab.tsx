/**
 * Performance Lab Page
 * Full Trading Journal & Risk Intelligence System
 */

import { useState, useEffect, useCallback } from "react";
import { 
  FlaskConical, Menu, LayoutGrid, Shield, BookOpen, Sparkles, 
  RefreshCw, Loader2
} from "lucide-react";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { toast } from "sonner";
import AccountSync from "@/components/performance-lab/AccountSync";
import PerformanceDashboard from "@/components/performance-lab/PerformanceDashboard";
import RiskAnalytics from "@/components/performance-lab/RiskAnalytics";
import TradeJournal from "@/components/performance-lab/TradeJournal";
import AIInsights from "@/components/performance-lab/AIInsights";
import performanceLabService from "@/services/performanceLab";
import type { 
  MT5Account, 
  OverviewMetrics, 
  EquityCurvePoint,
  RiskStabilityData,
  InsightsData
} from "@/data/performanceLabData";

type TabType = "overview" | "risk" | "journal" | "insights";

const tabs: { id: TabType; label: string; icon: typeof LayoutGrid }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "risk", label: "Risk", icon: Shield },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "insights", label: "Insights", icon: Sparkles },
];

export default function PerformanceLab() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  
  // Data states
  const [account, setAccount] = useState<MT5Account | null>(null);
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [equityCurve, setEquityCurve] = useState<EquityCurvePoint[]>([]);
  const [riskData, setRiskData] = useState<RiskStabilityData | null>(null);
  const [insightsData, setInsightsData] = useState<InsightsData | null>(null);
  
  // Loading states
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const loadAllData = useCallback(async () => {
    if (!account?.is_connected) return;
    
    try {
      setIsLoadingData(true);
      const [overviewRes, riskRes, insightsRes] = await Promise.all([
        performanceLabService.getOverview(),
        performanceLabService.getRiskAnalysis(),
        performanceLabService.getInsights(),
      ]);
      
      setMetrics(overviewRes.metrics);
      setEquityCurve(overviewRes.equity_curve);
      setRiskData(riskRes);
      setInsightsData(insightsRes);
    } catch (error) {
      console.error("Failed to load performance data:", error);
      toast.error("Failed to load performance data");
    } finally {
      setIsLoadingData(false);
    }
  }, [account?.is_connected]);

  useEffect(() => {
    if (account?.is_connected) {
      loadAllData();
    }
  }, [account?.is_connected, loadAllData]);

  const handleConnect = async (broker: string, accountId: string, password: string) => {
    try {
      setIsConnecting(true);
      const response = await performanceLabService.connectAccount(broker, accountId, password);
      
      if (response.success && response.account) {
        setAccount(response.account);
        toast.success(response.message);
      } else {
        toast.error(response.message || "Connection failed");
      }
    } catch (error) {
      console.error("Connection error:", error);
      toast.error("Failed to connect account");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      const response = await performanceLabService.syncAccount();
      
      if (response.success) {
        toast.success(`Synced ${response.trades_synced} trades`);
        await loadAllData();
        
        // Update account last synced time
        if (account) {
          setAccount({
            ...account,
            last_synced: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("Failed to sync account");
    } finally {
      setIsSyncing(false);
    }
  };

  const isConnected = account?.is_connected ?? false;

  return (
    <div className="min-h-screen bg-background" data-testid="performance-lab-page">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-muted/50 transition-colors"
              data-testid="sidebar-toggle"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                <FlaskConical className="w-4 h-4 text-primary" />
              </div>
              <div>
                <span className="font-semibold text-foreground">Performance Lab</span>
                <p className="text-[10px] text-muted-foreground hidden sm:block">
                  Measure. Improve. Stabilize.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 max-w-6xl mx-auto space-y-4">
        {/* Account Connection Section */}
        <AccountSync 
          account={account}
          onConnect={handleConnect}
          onSync={handleSync}
          isConnecting={isConnecting}
          isSyncing={isSyncing}
        />

        {/* Tab Navigation - only show when connected */}
        {isConnected && (
          <>
            <div className="flex gap-1 bg-secondary/30 p-1 rounded-lg">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === "overview" && (
                <PerformanceDashboard 
                  metrics={metrics}
                  equityCurve={equityCurve}
                  isLoading={isLoadingData}
                />
              )}
              {activeTab === "risk" && (
                <RiskAnalytics 
                  data={riskData}
                  isLoading={isLoadingData}
                />
              )}
              {activeTab === "journal" && (
                <TradeJournal isConnected={isConnected} />
              )}
              {activeTab === "insights" && (
                <AIInsights 
                  data={insightsData}
                  isLoading={isLoadingData}
                />
              )}
            </div>
          </>
        )}

        {/* Not Connected State - Show Preview */}
        {!isConnected && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-4">
              <p className="text-sm text-muted-foreground">
                Connect your MT5 account to unlock:
              </p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <LayoutGrid className="w-3.5 h-3.5 text-primary" />
                  Overview dashboard with equity curve & key metrics
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                  Risk stability scoring & behavior detection
                </li>
                <li className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-primary" />
                  Trade journaling with pre/post analysis
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  AI-powered performance insights
                </li>
              </ul>
            </div>

            {/* Preview Cards */}
            <h2 className="text-sm font-semibold text-muted-foreground">ANALYTICS PREVIEW</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { icon: LayoutGrid, title: "Equity Curve", desc: "Track your account growth over time" },
                { icon: Shield, title: "Risk Score", desc: "74/100 - Above average risk management" },
                { icon: BookOpen, title: "Journal", desc: "Document and learn from every trade" },
                { icon: Sparkles, title: "AI Insights", desc: "Pattern detection & recommendations" },
              ].map((item, i) => (
                <div key={i} className="glass-card p-4 opacity-60">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <h3 className="font-medium text-sm">{item.title}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
