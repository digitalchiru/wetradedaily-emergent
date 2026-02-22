/**
 * usePushNotifications Hook
 * React hook for managing push notification state and actions
 */

import { useState, useEffect, useCallback } from 'react';
import { pushNotificationService } from '@/services/pushNotifications';

interface UsePushNotificationsReturn {
  isSupported: boolean;
  permission: NotificationPermission;
  isEnabled: boolean;
  isLoading: boolean;
  error: string | null;
  enable: () => Promise<boolean>;
  showPriceAlert: (symbol: string, price: number, condition: string) => Promise<boolean>;
  showStructureAlert: (symbol: string, alertType: string, details: string) => Promise<boolean>;
  showLiquidityAlert: (symbol: string, zoneType: string, price: number) => Promise<boolean>;
  showTradeAlert: (symbol: string, action: 'buy' | 'sell', message: string) => Promise<boolean>;
}

export function usePushNotifications(): UsePushNotificationsReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize on mount
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      setError(null);

      const supported = pushNotificationService.isSupported();
      setIsSupported(supported);

      if (supported) {
        const currentPermission = pushNotificationService.getPermissionStatus();
        setPermission(currentPermission);
        setIsEnabled(currentPermission === 'granted');

        // Register service worker if permission granted
        if (currentPermission === 'granted') {
          await pushNotificationService.registerServiceWorker();
        }
      }

      setIsLoading(false);
    };

    init();
  }, []);

  // Enable notifications
  const enable = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      setError('Push notifications not supported');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const success = await pushNotificationService.initialize();
      
      if (success) {
        setPermission('granted');
        setIsEnabled(true);
      } else {
        setPermission(pushNotificationService.getPermissionStatus());
        setError('Failed to enable notifications');
      }

      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isSupported]);

  // Notification methods
  const showPriceAlert = useCallback(
    async (symbol: string, price: number, condition: string): Promise<boolean> => {
      if (!isEnabled) return false;
      return pushNotificationService.showPriceAlert(symbol, price, condition);
    },
    [isEnabled]
  );

  const showStructureAlert = useCallback(
    async (symbol: string, alertType: string, details: string): Promise<boolean> => {
      if (!isEnabled) return false;
      return pushNotificationService.showStructureAlert(symbol, alertType, details);
    },
    [isEnabled]
  );

  const showLiquidityAlert = useCallback(
    async (symbol: string, zoneType: string, price: number): Promise<boolean> => {
      if (!isEnabled) return false;
      return pushNotificationService.showLiquidityAlert(symbol, zoneType, price);
    },
    [isEnabled]
  );

  const showTradeAlert = useCallback(
    async (symbol: string, action: 'buy' | 'sell', message: string): Promise<boolean> => {
      if (!isEnabled) return false;
      return pushNotificationService.showTradeAlert(symbol, action, message);
    },
    [isEnabled]
  );

  return {
    isSupported,
    permission,
    isEnabled,
    isLoading,
    error,
    enable,
    showPriceAlert,
    showStructureAlert,
    showLiquidityAlert,
    showTradeAlert,
  };
}

export default usePushNotifications;
