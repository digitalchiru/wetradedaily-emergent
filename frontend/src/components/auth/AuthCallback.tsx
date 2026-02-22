/**
 * AuthCallback Component
 * Handles OAuth redirect and session exchange
 */

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const API_BASE = import.meta.env.REACT_APP_BACKEND_URL || '';

interface TwoFactorState {
  required: boolean;
  userId: string;
}

export function AuthCallback() {
  const navigate = useNavigate();
  const hasProcessed = useRef(false);
  const [twoFactor, setTwoFactor] = useState<TwoFactorState | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    // Prevent double processing in StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processCallback = async () => {
      // Extract session_id from URL hash
      const hash = window.location.hash;
      const sessionIdMatch = hash.match(/session_id=([^&]+)/);
      
      if (!sessionIdMatch) {
        setError('No session ID found');
        setTimeout(() => navigate('/auth'), 2000);
        return;
      }

      const sessionId = sessionIdMatch[1];

      try {
        // Exchange session_id for session_token
        const response = await fetch(`${API_BASE}/api/v1/auth/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ session_id: sessionId }),
        });

        if (!response.ok) {
          throw new Error('Authentication failed');
        }

        const data = await response.json();

        if (data.requires_2fa) {
          // Show 2FA verification form
          setTwoFactor({
            required: true,
            userId: data.user_id,
          });
        } else {
          // Success - redirect to dashboard
          // Clear hash from URL
          window.history.replaceState(null, '', window.location.pathname);
          navigate('/dashboard', { state: { user: data.user } });
        }
      } catch (err) {
        console.error('Auth callback error:', err);
        setError('Authentication failed. Please try again.');
        setTimeout(() => navigate('/auth'), 3000);
      }
    };

    processCallback();
  }, [navigate]);

  const handle2FAVerify = async () => {
    if (!twoFactor || !code || code.length !== 6) return;

    setIsVerifying(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/2fa/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          user_id: twoFactor.userId,
          code: code,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        window.history.replaceState(null, '', window.location.pathname);
        navigate('/dashboard', { state: { user: data.user } });
      } else {
        setError('Invalid verification code');
        setCode('');
      }
    } catch (err) {
      setError('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // 2FA verification form
  if (twoFactor?.required) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-card rounded-2xl p-8 border border-border">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Two-Factor Authentication</h1>
            <p className="text-muted-foreground mt-2">
              Enter the 6-digit code from your authenticator app
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full text-center text-3xl tracking-[0.5em] font-mono bg-background border border-border rounded-lg py-4 focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handle2FAVerify()}
            />

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <button
              onClick={handle2FAVerify}
              disabled={code.length !== 6 || isVerifying}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify'
              )}
            </button>

            <p className="text-xs text-center text-muted-foreground mt-4">
              You can also use one of your backup codes
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-6">
        <span className="text-2xl font-bold text-primary-foreground">W</span>
      </div>
      
      <div className="flex items-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="text-lg text-foreground">
          {error ? error : 'Completing sign in...'}
        </span>
      </div>

      {error && (
        <p className="text-sm text-muted-foreground mt-4">Redirecting to login...</p>
      )}
    </div>
  );
}

export default AuthCallback;
