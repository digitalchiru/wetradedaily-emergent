import { useCallback } from 'react';
import { apiService } from '@/services/api';

const SESSION_ID_KEY = 'wtd_session_id';

function getOrCreateSessionId(): string {
  let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
  
  if (!sessionId) {
    sessionId = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  
  return sessionId;
}

export function useAnalytics() {
  const trackEvent = useCallback(async (
    eventType: string,
    eventName: string,
    eventData?: Record<string, any>
  ) => {
    try {
      await apiService.trackEvent({
        session_id: getOrCreateSessionId(),
        event_type: eventType,
        event_name: eventName,
        event_data: eventData,
        page_url: window.location.href,
        referrer: document.referrer || undefined,
      });
    } catch (err) {
      console.error('Failed to track event:', err);
    }
  }, []);

  const trackPageView = useCallback((pageName: string) => {
    trackEvent('page_view', pageName, { path: window.location.pathname });
  }, [trackEvent]);

  const trackButtonClick = useCallback((buttonName: string, context?: string) => {
    trackEvent('button_click', buttonName, { context });
  }, [trackEvent]);

  const trackFeatureUse = useCallback((featureName: string, details?: Record<string, any>) => {
    trackEvent('feature_use', featureName, details);
  }, [trackEvent]);

  const trackConversion = useCallback((step: string, details?: Record<string, any>) => {
    trackEvent('conversion', step, details);
  }, [trackEvent]);

  return {
    trackEvent,
    trackPageView,
    trackButtonClick,
    trackFeatureUse,
    trackConversion,
    sessionId: getOrCreateSessionId(),
  };
}
