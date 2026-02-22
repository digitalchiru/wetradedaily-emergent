/**
 * Dashboard Page (Coming Soon)
 * Overview and analytics dashboard
 */

import { useState } from "react";
import { LayoutDashboard, Bell, TrendingUp, Wallet, Activity, Calendar, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppSidebar } from '@/components/shared/AppSidebar';

export default function Dashboard() {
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
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">Dashboard</span>
            </div>
          </div>
          <button className="p-2 rounded-lg hover:bg-muted/50 transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 max-w-6xl mx-auto">
        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/30 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <LayoutDashboard className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Dashboard Coming Soon</h1>
              <p className="text-sm text-muted-foreground">Your trading command center is being built</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Get a complete overview of your trading performance, market insights, and personalized analytics — all in one place.
          </p>
          <button 
            onClick={() => navigate('/trade-room')}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Go to Trade Room
          </button>
        </div>

        {/* Preview Cards */}
        <h2 className="text-sm font-semibold text-muted-foreground mb-3">WHAT'S COMING</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: TrendingUp, title: 'Performance Overview', desc: 'Track your P/L, win rate, and growth over time' },
            { icon: Wallet, title: 'Portfolio Summary', desc: 'View all your connected broker accounts' },
            { icon: Activity, title: 'Market Pulse', desc: 'Real-time market sentiment and key levels' },
            { icon: Calendar, title: 'Economic Calendar', desc: 'Stay ahead of high-impact news events' },
            { icon: Bell, title: 'Smart Alerts', desc: 'Get notified when price hits your levels' },
            { icon: LayoutDashboard, title: 'Custom Widgets', desc: 'Build your personalized dashboard' },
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
