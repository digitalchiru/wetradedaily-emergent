const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL || '';

class ApiService {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = `${BACKEND_URL}/api/v1`;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.detail || error.message || 'Request failed');
    }

    return response.json();
  }

  // Auth endpoints
  async syncSupabaseUser() {
    return this.request('/auth/sync-supabase-user', { method: 'POST' });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async logout() {
    return this.request('/auth/logout', { method: 'POST' });
  }

  // User endpoints
  async getProfile() {
    return this.request('/users/profile');
  }

  async updateProfile(data: { full_name?: string; phone?: string }) {
    return this.request('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getPreferences() {
    return this.request('/users/preferences');
  }

  async updatePreferences(data: Record<string, any>) {
    return this.request('/users/preferences', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Subscription endpoints
  async getSubscriptionStatus() {
    return this.request('/subscriptions/status');
  }

  async createPaymentOrder(plan: string = 'yearly') {
    return this.request('/subscriptions/create-order', {
      method: 'POST',
      body: JSON.stringify({ plan }),
    });
  }

  async verifyPayment(paymentData: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    return this.request('/subscriptions/verify-payment', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async cancelSubscription() {
    return this.request('/subscriptions/cancel', { method: 'POST' });
  }

  // Market endpoints
  async getTicker() {
    return this.request('/market/ticker');
  }

  async getSymbolTicker(symbol: string) {
    return this.request(`/market/ticker/${symbol}`);
  }

  async getMarketStructure(symbol: string, timeframe: string = '1H') {
    return this.request(`/market/structure/${symbol}?timeframe=${timeframe}`);
  }

  async getLiquidityZones(symbol: string, timeframe: string = '1H') {
    return this.request(`/market/liquidity/${symbol}?timeframe=${timeframe}`);
  }

  async getFairValueGaps(symbol: string, timeframe: string = '1H') {
    return this.request(`/market/fvg/${symbol}?timeframe=${timeframe}`);
  }

  async getOrderBlocks(symbol: string, timeframe: string = '1H') {
    return this.request(`/market/orderblocks/${symbol}?timeframe=${timeframe}`);
  }

  async getPremiumDiscount(symbol: string, timeframe: string = '1H') {
    return this.request(`/market/premium-discount/${symbol}?timeframe=${timeframe}`);
  }

  // Analytics endpoints
  async trackEvent(event: {
    session_id: string;
    event_type: string;
    event_name: string;
    event_data?: Record<string, any>;
    page_url?: string;
    referrer?: string;
  }) {
    return this.request('/analytics/event', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  // Health endpoints
  async healthCheck() {
    return this.request('/health');
  }
}

export const apiService = new ApiService();
export default apiService;
