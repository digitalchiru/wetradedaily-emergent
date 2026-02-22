import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DemoAuthProvider } from "@/contexts/DemoAuthContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { AuthCallback } from "@/components/auth/AuthCallback";
import Index from "./pages/Index";
import DemoAuth from "./pages/DemoAuth";
import Dashboard from "./pages/Dashboard";
import TradeRoomV2 from "./pages/TradeRoomV2";
import BrokerXray from "./pages/BrokerXray";
import StrategyWall from "./pages/StrategyWallEnhanced";
import StrategyDetail from "./pages/StrategyDetail";
import AdminPanel from "./pages/AdminPanel";
import PerformanceLab from "./pages/PerformanceLab";
import LearningHub from "./pages/LearningHub";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <DemoAuthProvider>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<DemoAuth />} />
                
                {/* Main App Routes */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/trade-room" element={<TradeRoomV2 />} />
                <Route path="/broker-xray" element={<BrokerXray />} />
                <Route path="/performance-lab" element={<PerformanceLab />} />
                <Route path="/learning-hub" element={<LearningHub />} />
                <Route path="/profile" element={<ProfilePage />} />
                
                {/* Other feature routes */}
                <Route path="/strategy-wall" element={<StrategyWall />} />
                <Route path="/strategy-wall/:id" element={<StrategyDetail />} />
                <Route path="/admin" element={<AdminPanel />} />
                
                {/* Catch-all Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              <MobileBottomNav />
            </DemoAuthProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
