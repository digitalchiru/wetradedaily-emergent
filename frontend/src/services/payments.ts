/**
 * Payments Service - API calls for Stripe checkout and subscriptions
 */

const API_BASE = `${import.meta.env.REACT_APP_BACKEND_URL || ""}/api/v1/payments`;

// Types
export interface SubscriptionPackage {
  id: string;
  name: string;
  amount: number;
  currency: string;
  period: string;
  tier: string;
  features: string[];
}

export interface CheckoutResponse {
  checkout_url: string;
  session_id: string;
}

export interface PaymentStatus {
  status: string;
  payment_status: string;
  amount: number;
  currency: string;
  package_id?: string;
}

export interface Subscription {
  has_subscription: boolean;
  tier: string;
  status: string;
  period?: string;
  started_at?: string;
  expires_at?: string;
}

export interface PaymentTransaction {
  transaction_id: string;
  session_id: string;
  package_id: string;
  amount: number;
  currency: string;
  tier: string;
  period: string;
  payment_status: string;
  status: string;
  created_at: string;
}

class PaymentsService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...options?.headers },
      credentials: 'include',
      ...options,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Request failed" }));
      throw new Error(error.detail || "Request failed");
    }
    return response.json();
  }

  /**
   * Get available subscription packages
   */
  async getPackages(): Promise<{ packages: SubscriptionPackage[] }> {
    return this.request("/packages");
  }

  /**
   * Create a Stripe checkout session
   */
  async createCheckout(packageId: string): Promise<CheckoutResponse> {
    const originUrl = window.location.origin;
    return this.request("/checkout", {
      method: "POST",
      body: JSON.stringify({
        package_id: packageId,
        origin_url: originUrl
      })
    });
  }

  /**
   * Get payment status for a checkout session
   */
  async getPaymentStatus(sessionId: string): Promise<PaymentStatus> {
    return this.request(`/status/${sessionId}`);
  }

  /**
   * Get current user's subscription
   */
  async getSubscription(): Promise<Subscription> {
    return this.request("/subscription");
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(limit: number = 20): Promise<{ transactions: PaymentTransaction[] }> {
    return this.request(`/history?limit=${limit}`);
  }

  /**
   * Poll payment status with retry
   */
  async pollPaymentStatus(
    sessionId: string, 
    maxAttempts: number = 10, 
    intervalMs: number = 2000
  ): Promise<PaymentStatus> {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      const status = await this.getPaymentStatus(sessionId);
      
      if (status.payment_status === 'paid' || status.status === 'completed') {
        return status;
      }
      
      if (status.status === 'expired' || status.payment_status === 'failed') {
        return status;
      }
      
      attempts++;
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
    
    throw new Error('Payment status check timed out');
  }

  /**
   * Initiate checkout and redirect to Stripe
   */
  async checkout(packageId: string): Promise<void> {
    const { checkout_url } = await this.createCheckout(packageId);
    window.location.href = checkout_url;
  }
}

// Export singleton instance
export const paymentsService = new PaymentsService();
export default paymentsService;
