import TopNavBar from "@/components/trade-room/TopNavBar";
import TickerBar from "@/components/trade-room/TickerBar";

const PerformanceLab = () => (
  <div className="flex h-screen flex-col bg-background">
    <TopNavBar />
    <TickerBar />
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-3">
        <h1 className="text-2xl font-bold text-foreground">Performance Lab</h1>
        <p className="text-muted-foreground text-sm">Coming soon — this feature is under development.</p>
      </div>
    </div>
  </div>
);

export default PerformanceLab;
