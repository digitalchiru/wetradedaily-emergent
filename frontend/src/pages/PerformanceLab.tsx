/**
 * Performance Lab Page (Coming Soon)
 * Track and analyze trading performance
 */

import { useState } from "react";
import { BarChart2, TrendingUp, Target, Calendar, Award, PieChart, Activity, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppSidebar } from '@/components/shared/AppSidebar';

export default function PerformanceLab() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="min-h-screen bg-background">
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
              <div className="w-8 h-8 rounded-lg bg-chart-purple flex items-center justify-center">
                <BarChart2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold">Performance Lab</span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 max-w-6xl mx-auto">
        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-chart-purple/20 to-chart-purple/5 border border-chart-purple/30 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-chart-purple/20 flex items-center justify-center">
              <BarChart2 className="w-6 h-6 text-chart-purple" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Performance Lab Coming Soon</h1>
              <p className="text-sm text-muted-foreground">Deep dive into your trading analytics</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Analyze your trading patterns, identify strengths and weaknesses, and optimize your strategy with data-driven insights.
          </p>
          <button 
            onClick={() => navigate('/trade-room')}
            className="px-4 py-2 rounded-lg bg-chart-purple text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Go to Trade Room
          </button>
        </div>

        {/* Preview Cards */}
        <h2 className="text-sm font-semibold text-muted-foreground mb-3">ANALYTICS FEATURES</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: TrendingUp, title: 'Equity Curve', desc: 'Visualize your account growth over time' },
            { icon: Target, title: 'Win/Loss Analysis', desc: 'Understand your winning and losing patterns' },
            { icon: Calendar, title: 'Calendar View', desc: 'See your daily, weekly, monthly performance' },
            { icon: PieChart, title: 'Symbol Breakdown', desc: 'Which pairs are most profitable for you' },
            { icon: Activity, title: 'Session Analysis', desc: 'Find your best trading hours' },
            { icon: Award, title: 'Strategy Scoring', desc: 'Rate your strategies by performance' },
          ].map((item, i) => (
            <div key={i} className="glass-card p-4 opacity-60">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <h3 className="font-medium">{item.title}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
