import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

type UserRole = 'user' | 'pro' | 'admin';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requiredRoles?: UserRole[];
  requirePro?: boolean;
}

export function ProtectedRoute({ 
  children, 
  requireAuth = true,
  requiredRoles,
  requirePro = false 
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  // Check authentication
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Check role requirements
  if (requiredRoles && user) {
    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">🔒</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Access Denied
            </h1>
            <p className="text-muted-foreground mb-6">
              You don't have permission to access this page. Required role: {requiredRoles.join(' or ')}.
            </p>
            <a
              href="/dashboard"
              className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      );
    }
  }

  // Check Pro subscription requirement
  if (requirePro && user) {
    const isPro = user.role === 'pro' || user.role === 'admin' || user.subscription_tier === 'pro' || user.subscription_tier === 'enterprise';
    if (!isPro) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">⭐</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Pro Feature
            </h1>
            <p className="text-muted-foreground mb-6">
              This feature requires a Pro subscription. Upgrade now to unlock advanced trading tools.
            </p>
            <a
              href="/profile?tab=billing"
              className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Upgrade to Pro
            </a>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
