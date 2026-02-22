/**
 * Unified App Sidebar Navigation Component
 * Full-featured design with Demo Trader, descriptions, and Quick Actions
 */

import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard,
  LineChart,
  Search,
  Layers,
  BarChart2,
  GraduationCap,
  X,
  ChevronRight,
  Wallet,
  Bell,
  Settings,
  LogOut,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    icon: LayoutDashboard, 
    path: '/dashboard',
    description: 'Overview & analytics'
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
    description: 'Trading journal & risk intel'
  },
  { 
    id: 'learning-hub', 
    label: 'Learning Hub', 
    icon: GraduationCap, 
    path: '/learning-hub',
    description: 'SMC education & tutorials'
  },
];

const quickActions = [
  { id: 'wallet', label: 'Connected Wallet', icon: Wallet },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (path: string) => {
    navigate(path);
    onClose();
  };

  const handleSignOut = () => {
    // Navigate to home/landing page
    navigate('/');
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
        'fixed inset-y-0 left-0 z-50 w-72 bg-[#0a0f14] border-r border-border/30',
        'transform transition-transform duration-300 ease-out',
        'flex flex-col overflow-hidden',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">W</span>
            </div>
            <div>
              <h1 className="font-semibold text-base text-foreground">WeTradeDaily</h1>
              <p className="text-[10px] text-muted-foreground">Institutional Trading OS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted/30 transition-colors text-muted-foreground hover:text-foreground"
            data-testid="sidebar-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Trader Card */}
        <div className="mx-4 mb-4">
          <button 
            onClick={() => handleNavClick('/profile')}
            className="w-full bg-primary/15 border border-primary/20 rounded-xl p-3 flex items-center gap-3 hover:bg-primary/20 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-sm text-foreground">Demo Trader</p>
              <p className="text-[11px] text-muted-foreground">Free Trial · 14 days left</p>
            </div>
            <ChevronRight className="w-4 h-4 text-primary/50" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4">
          {/* Main Menu Label */}
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">
            Main Menu
          </p>

          {/* Nav Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path !== '/' && location.pathname.startsWith(item.path));
              const Icon = item.icon;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.path)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all group',
                    isActive 
                      ? 'bg-primary/15 border border-primary/25' 
                      : 'hover:bg-muted/20'
                  )}
                  data-testid={`nav-item-${item.id}`}
                >
                  {/* Icon */}
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                    isActive 
                      ? 'bg-primary/20' 
                      : 'bg-muted/30 group-hover:bg-muted/50'
                  )}>
                    <Icon className={cn(
                      'w-5 h-5 transition-colors',
                      isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                    )} />
                  </div>
                  
                  {/* Label & Description */}
                  <div className="flex-1 text-left min-w-0">
                    <p className={cn(
                      'text-sm font-medium leading-tight',
                      isActive ? 'text-primary' : 'text-foreground'
                    )}>
                      {item.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {item.description}
                    </p>
                  </div>

                  {/* Badge or Arrow */}
                  {item.badge ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-chart-yellow/20 text-chart-yellow border border-chart-yellow/30">
                      {item.badge}
                    </span>
                  ) : null}
                  
                  <ChevronRight className={cn(
                    'w-4 h-4 shrink-0 transition-colors',
                    isActive ? 'text-primary' : 'text-muted-foreground/50'
                  )} />
                </button>
              );
            })}
          </nav>

          {/* Quick Actions */}
          <div className="mt-6 mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3 px-1">
              Quick Actions
            </p>
            
            <div className="space-y-1">
              {quickActions.map((action) => {
                const Icon = action.icon;
                const handleAction = () => {
                  if (action.id === 'settings') {
                    handleNavClick('/profile');
                  }
                };
                return (
                  <button
                    key={action.id}
                    onClick={handleAction}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/20 transition-colors group"
                    data-testid={`action-${action.id}`}
                  >
                    <Icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                      {action.label}
                    </span>
                  </button>
                );
              })}

              {/* Sign Out */}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-destructive/10 transition-colors group"
                data-testid="action-signout"
              >
                <LogOut className="w-5 h-5 text-destructive" />
                <span className="text-sm text-destructive">Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border/20 text-[10px] text-muted-foreground/50">
          v3.0.0 · © 2026 WeTradeDaily
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;
