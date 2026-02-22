/**
 * Shared App Layout Component
 * Provides consistent sidebar navigation across all pages
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Home } from 'lucide-react';
import { AppSidebar } from '@/components/shared/AppSidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  showHeader?: boolean;
  headerContent?: React.ReactNode;
}

// Simple header component for pages
export function PageHeader({ 
  title = "WeTradeDaily",
  onMenuClick 
}: { 
  title?: string; 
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

// Re-export the sidebar for backward compatibility
export { AppSidebar } from '@/components/shared/AppSidebar';

// Layout wrapper component
export function AppLayout({ children, title, showHeader = true, headerContent }: AppLayoutProps) {
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      {showHeader && (
        <PageHeader 
          title={title} 
          onMenuClick={() => setShowSidebar(true)} 
        />
      )}
      
      {headerContent}
      
      <main className="pb-20 md:pb-0">
        {children}
      </main>
    </div>
  );
}

export default AppLayout;
