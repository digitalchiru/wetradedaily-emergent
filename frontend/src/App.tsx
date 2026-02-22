import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import TradeRoom from "./pages/TradeRoom";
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
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Protected Routes - Require Authentication & Active Subscription */}
            <Route
              path="/trade-room"
              element={
                <ProtectedRoute requireSubscription={false}>
                  <TradeRoom />
                </ProtectedRoute>
              }
            />
            <Route
              path="/broker-xray"
              element={
                <ProtectedRoute requireSubscription={true}>
                  <BrokerXray />
                </ProtectedRoute>
              }
            />
            <Route
              path="/strategy-wall"
              element={
                <ProtectedRoute requireSubscription={true}>
                  <StrategyWall />
                </ProtectedRoute>
              }
            />
            <Route
              path="/strategy-wall/:id"
              element={
                <ProtectedRoute requireSubscription={true}>
                  <StrategyDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/performance-lab"
              element={
                <ProtectedRoute requireSubscription={true}>
                  <PerformanceLab />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning-hub"
              element={
                <ProtectedRoute requireSubscription={true}>
                  <LearningHub />
                </ProtectedRoute>
              }
            />
            
            {/* Catch-all Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
