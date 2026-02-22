/**
 * Push Notification Service
 * Handles service worker registration and push subscriptions
 */

const API_BASE = import.meta.env.REACT_APP_BACKEND_URL || '';

interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  type?: 'price_alert' | 'trade_alert' | 'structure_alert' | 'liquidity_alert';
  data?: Record<string, any>;
  actions?: { action: string; title: string }[];
}

class PushNotificationService {
  private registration: ServiceWorkerRegistration | null = null;
  private subscription: PushSubscription | null = null;

  /**
   * Check if push notifications are supported
   */
  isSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }

  /**
   * Get current permission status
   */
  getPermissionStatus(): NotificationPermission {
    if (!('Notification' in window)) return 'denied';
    return Notification.permission;
  }

  /**
   * Request notification permission
   */
  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported');
      return 'denied';
    }

    const permission = await Notification.requestPermission();
    console.log('Notification permission:', permission);
    return permission;
  }

  /**
   * Register service worker
   */
  async registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service workers not supported');
      return null;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });
      
      console.log('Service worker registered:', this.registration.scope);
      
      // Wait for the service worker to be ready
      await navigator.serviceWorker.ready;
      
      return this.registration;
    } catch (error) {
      console.error('Service worker registration failed:', error);
      return null;
    }
  }

  /**
   * Initialize push notifications
   */
  async initialize(): Promise<boolean> {
    if (!this.isSupported()) {
      console.warn('Push notifications not supported');
      return false;
    }

    // Register service worker
    const registration = await this.registerServiceWorker();
    if (!registration) return false;

    // Check/request permission
    const permission = this.getPermissionStatus();
    if (permission === 'denied') {
      console.warn('Notification permission denied');
      return false;
    }

    if (permission === 'default') {
      const newPermission = await this.requestPermission();
      if (newPermission !== 'granted') return false;
    }

    return true;
  }

  /**
   * Show a local notification (without push)
   */
  async showNotification(payload: PushNotificationPayload): Promise<boolean> {
    if (!this.registration) {
      await this.registerServiceWorker();
    }

    if (!this.registration) return false;

    const permission = this.getPermissionStatus();
    if (permission !== 'granted') return false;

    try {
      await this.registration.showNotification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/favicon.ico',
        badge: payload.badge || '/favicon.ico',
        tag: `wtd-${payload.type || 'general'}-${Date.now()}`,
        vibrate: [200, 100, 200],
        data: {
          type: payload.type,
          ...payload.data
        },
        actions: payload.actions
      });
      return true;
    } catch (error) {
      console.error('Failed to show notification:', error);
      return false;
    }
  }

  /**
   * Show price alert notification
   */
  async showPriceAlert(symbol: string, price: number, condition: string): Promise<boolean> {
    return this.showNotification({
      title: `Price Alert: ${symbol}`,
      body: `${symbol} has ${condition} ${price.toLocaleString()}`,
      type: 'price_alert',
      data: { symbol, price, condition },
      actions: [
        { action: 'view', title: 'View Chart' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });
  }

  /**
   * Show structure alert notification
   */
  async showStructureAlert(symbol: string, alertType: string, details: string): Promise<boolean> {
    return this.showNotification({
      title: `${alertType.toUpperCase()} Alert: ${symbol}`,
      body: details,
      type: 'structure_alert',
      data: { symbol, alertType },
      actions: [
        { action: 'analyze', title: 'View Analysis' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });
  }

  /**
   * Show liquidity alert notification
   */
  async showLiquidityAlert(symbol: string, zoneType: string, price: number): Promise<boolean> {
    return this.showNotification({
      title: `Liquidity Sweep: ${symbol}`,
      body: `${zoneType} liquidity swept at ${price.toLocaleString()}`,
      type: 'liquidity_alert',
      data: { symbol, zoneType, price },
      actions: [
        { action: 'view', title: 'View Chart' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });
  }

  /**
   * Show trade alert notification
   */
  async showTradeAlert(symbol: string, action: 'buy' | 'sell', message: string): Promise<boolean> {
    return this.showNotification({
      title: `Trade Signal: ${symbol}`,
      body: `${action.toUpperCase()}: ${message}`,
      type: 'trade_alert',
      data: { symbol, action },
      actions: [
        { action: 'trade', title: 'Open Trade Room' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });
  }

  /**
   * Get service worker version
   */
  async getVersion(): Promise<string | null> {
    if (!this.registration?.active) return null;

    return new Promise((resolve) => {
      const messageChannel = new MessageChannel();
      messageChannel.port1.onmessage = (event) => {
        resolve(event.data?.version || null);
      };
      this.registration!.active!.postMessage(
        { type: 'GET_VERSION' },
        [messageChannel.port2]
      );
      
      // Timeout after 1 second
      setTimeout(() => resolve(null), 1000);
    });
  }

  /**
   * Update service worker
   */
  async update(): Promise<boolean> {
    if (!this.registration) return false;
    
    try {
      await this.registration.update();
      
      // Skip waiting for the new service worker
      if (this.registration.waiting) {
        this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      
      return true;
    } catch (error) {
      console.error('Failed to update service worker:', error);
      return false;
    }
  }
}

// Export singleton instance
export const pushNotificationService = new PushNotificationService();
export default pushNotificationService;
