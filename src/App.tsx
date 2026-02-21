import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import TradeRoom from "./pages/TradeRoom";
import BrokerXray from "./pages/BrokerXray";
import StrategyWall from "./pages/StrategyWall";
import StrategyDetail from "./pages/StrategyDetail";
import StrategyCompare from "./pages/StrategyCompare";
import StrategyLicenses from "./pages/StrategyLicenses";
import PerformanceLab from "./pages/PerformanceLab";
import LearningHub from "./pages/LearningHub";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/trade-room" element={<TradeRoom />} />
          <Route path="/broker-xray" element={<BrokerXray />} />
          <Route path="/strategy-wall" element={<StrategyWall />} />
          <Route path="/strategy-wall/:id" element={<StrategyDetail />} />
          <Route path="/strategy-wall/compare" element={<StrategyCompare />} />
          <Route path="/strategy-wall/licenses" element={<StrategyLicenses />} />
          <Route path="/performance-lab" element={<PerformanceLab />} />
          <Route path="/learning-hub" element={<LearningHub />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
