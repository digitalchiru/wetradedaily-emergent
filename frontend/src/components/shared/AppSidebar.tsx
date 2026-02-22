/**
 * Unified App Sidebar Navigation Component
 * Clean, minimal design matching the reference
 */

import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home,
  BarChart2,
  Search,
  Layers,
  FlaskConical,
  GraduationCap,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { 
    id: 'home', 
    label: 'Home', 
    icon: Home, 
    path: '/'
  },
  { 
    id: 'trade-room', 
    label: 'Trade Room', 
    icon: BarChart2, 
    path: '/trade-room'
  },
  { 
    id: 'broker-xray', 
    label: 'Broker X-Ray', 
    icon: Search, 
    path: '/broker-xray'
  },
  { 
    id: 'strategy-wall', 
    label: 'Strategy Wall', 
    icon: Layers, 
    path: '/strategy-wall'
  },
  { 
    id: 'performance-lab', 
    label: 'Performance Lab', 
    icon: FlaskConical, 
    path: '/performance-lab'
  },
  { 
    id: 'learning-hub', 
    label: 'Learning Hub', 
    icon: GraduationCap, 
    path: '/learning-hub'
  },
];

export function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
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
        'fixed inset-y-0 left-0 z-50 w-64 bg-[#0a0f14] border-r border-border/20',
        'transform transition-transform duration-300 ease-out',
        'flex flex-col',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-base">W</span>
            </div>
            <span className="font-semibold text-base text-foreground">WeTradeDaily</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted/30 transition-colors text-muted-foreground hover:text-foreground"
            data-testid="sidebar-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path !== '/' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-1 transition-all',
                  'group',
                  isActive 
                    ? 'bg-primary/15 text-primary' 
                    : 'text-muted-foreground hover:bg-muted/20 hover:text-foreground'
                )}
                data-testid={`nav-item-${item.id}`}
              >
                <Icon className={cn(
                  'w-5 h-5 transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                )} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border/20 text-[10px] text-muted-foreground/50">
          © 2026 WeTradeDaily
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;
