import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DemoAuthProvider } from "@/contexts/DemoAuthContext";
import Index from "./pages/Index";
import DemoAuth from "./pages/DemoAuth";
import TradeRoomV2 from "./pages/TradeRoomV2";
import BrokerXray from "./pages/BrokerXray";
import StrategyWall from "./pages/StrategyWall";
import StrategyDetail from "./pages/StrategyDetail";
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
        <DemoAuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<DemoAuth />} />
            
            {/* Trade Room - public for demo access */}
            <Route path="/trade-room" element={<TradeRoomV2 />} />
            
            {/* Other feature routes - public for now */}
            <Route path="/broker-xray" element={<BrokerXray />} />
            <Route path="/strategy-wall" element={<StrategyWall />} />
            <Route path="/strategy-wall/:id" element={<StrategyDetail />} />
            <Route path="/performance-lab" element={<PerformanceLab />} />
            <Route path="/learning-hub" element={<LearningHub />} />
            
            {/* Catch-all Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </DemoAuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
