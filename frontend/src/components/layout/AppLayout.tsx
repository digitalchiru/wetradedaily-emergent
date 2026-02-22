/**
 * Shared App Layout Component
 * Provides consistent sidebar navigation across all pages
 */

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, LineChart, Search, GraduationCap, BarChart2,
  X, ChevronRight, Wallet, Bell, Settings, LogOut, User, Menu, Home, Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
  headerContent?: React.ReactNode;
}

const navItems = [
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    icon: LayoutDashboard, 
    path: '/dashboard',
    description: 'Overview & analytics',
    badge: 'Soon'
  },
  { 
    id: 'trade-room', 
    label: 'Trade Room', 
    icon: LineChart, 
    path: '/trade-room',
    description: 'Charts & SMC analysis'
  },
  { 
    id: 'broker-xray', 
    label: 'Broker X-Ray', 
    icon: Search, 
    path: '/broker-xray',
    description: 'Compare & connect brokers'
  },
  { 
    id: 'strategy-vault', 
    label: 'Strategy Vault', 
    icon: Layers, 
    path: '/strategy-wall',
    description: 'Algo strategies & licenses'
  },
  { 
    id: 'performance-lab', 
    label: 'Performance Lab', 
    icon: BarChart2, 
    path: '/performance-lab',
    description: 'Track your performance',
    badge: 'Soon'
  },
  { 
    id: 'learning-hub', 
    label: 'Learning Hub', 
    icon: GraduationCap, 
    path: '/learning-hub',
    description: 'SMC education & tutorials',
    badge: 'Soon'
  },
];

const bottomItems = [
  { id: 'wallet', label: 'Connected Wallet', icon: Wallet, path: '#' },
  { id: 'notifications', label: 'Notifications', icon: Bell, path: '#' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '#' },
];

export function AppSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 w-72 bg-[#0d1117] border-r border-border/30',
        'transform transition-transform duration-300 ease-out',
        'flex flex-col',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">W</span>
            </div>
            <div>
              <h1 className="font-bold text-lg">WeTradeDaily</h1>
              <p className="text-[10px] text-muted-foreground">Institutional Trading OS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
            data-testid="sidebar-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Profile Card */}
        <div className="p-3 mx-3 mt-3 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Demo Trader</p>
              <p className="text-[10px] text-muted-foreground">Free Trial · 14 days left</p>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 pt-2 pb-1">
            Main Menu
          </p>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all',
                  'group relative',
                  isActive 
                    ? 'bg-primary/15 text-primary' 
                    : 'text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                )}
                data-testid={`nav-item-${item.id}`}
              >
                <div className={cn(
                  'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                  isActive ? 'bg-primary/20' : 'bg-muted/30 group-hover:bg-muted/50'
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{item.description}</p>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-chart-yellow/15 text-chart-yellow">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className={cn(
                  'w-4 h-4 shrink-0 transition-transform',
                  isActive ? 'text-primary' : 'text-muted-foreground/50',
                  'group-hover:translate-x-0.5'
                )} />
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="p-3 border-t border-border/30 space-y-1">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 pb-1">
            Quick Actions
          </p>
          {bottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted/30 hover:text-foreground transition-colors"
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
          
          {/* Logout */}
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors mt-2">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>

        {/* Version Footer */}
        <div className="px-4 py-2 border-t border-border/30 text-[10px] text-muted-foreground/50">
          v3.1.0 · © 2026 WeTradeDaily
        </div>
      </aside>
    </>
  );
}

// Simple header component for pages
export function PageHeader({ 
  title, 
  onMenuClick 
}: { 
  title: string; 
  onMenuClick: () => void;
}) {
  const navigate = useNavigate();
  
  return (
    <header className="border-b border-border/30 bg-card/50 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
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
            <span className="font-semibold hidden sm:block">{title}</span>
          </div>
        </div>
        <button 
          onClick={() => navigate('/')}
          className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
        >
          <Home className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

// Layout wrapper component
export function AppLayout({ children, showHeader = true, headerContent }: AppLayoutProps) {
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      {showHeader && (
        <PageHeader 
          title="WeTradeDaily" 
          onMenuClick={() => setShowSidebar(true)} 
        />
      )}
      
      {headerContent}
      
      <main>
        {children}
      </main>
    </div>
  );
}

export default AppLayout;
