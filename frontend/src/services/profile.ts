/**
 * Profile Service - API calls for user profile, settings, and billing
 */

const API_BASE = `${import.meta.env.REACT_APP_BACKEND_URL || ""}/api/v1/profile`;

// Types
export interface TradingRules {
  max_risk_per_trade: number;
  max_trades_per_day: number;
  max_daily_loss: number;
  max_losing_trades_per_day: number;
  risk_reward_ratio: number;
  trading_sessions: string[];
  preferred_pairs: string[];
}

export interface OnboardingQuestion {
  id: string;
  question: string;
  type: "slider" | "select" | "multi-select" | "number";
  options?: { value: any; label: string }[];
  min_value?: number;
  max_value?: number;
  step?: number;
  default_value?: any;
  unit?: string;
  description?: string;
}

export interface ConnectedAccount {
  id: string;
  user_id: string;
  broker: string;
  account_id: string;
  account_name: string;
  platform: string;
  account_type: string;
  status: "connected" | "disconnected" | "error";
  balance: number;
  equity: number;
  margin: number;
  free_margin: number;
  margin_level: number;
  leverage: string;
  currency: string;
  connected_at: string;
  last_synced: string;
  server: string;
}

export interface AccountFinancials {
  balance: number;
  equity: number;
  margin: number;
  free_margin: number;
  margin_level: number;
  leverage: string;
  currency: string;
  profit_today: number;
  profit_week: number;
  profit_month: number;
  total_trades: number;
  open_positions: number;
}

export interface PrivacySettings {
  show_total_pnl: boolean;
  show_win_rate: boolean;
  show_balance: boolean;
  show_equity: boolean;
  show_monthly_return: boolean;
  show_drawdown: boolean;
  public_profile: boolean;
}

export interface AppearanceSettings {
  theme: "dark" | "light" | "system";
  compact_mode: boolean;
  show_animations: boolean;
}

export interface NotificationSettings {
  push_enabled: boolean;
  trade_alerts: boolean;
  community_alerts: boolean;
  price_alerts: boolean;
  daily_summary: boolean;
  weekly_report: boolean;
  marketing_emails: boolean;
}

export interface BillingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  period: string;
  features: string[];
  is_popular: boolean;
}

export interface UserSubscription {
  plan_type: string;
  started_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  auto_renew: boolean;
}

export interface ActiveSession {
  id: string;
  device_type: string;
  device_name: string;
  browser: string;
  ip_address: string;
  location: string;
  last_active: string;
  is_current: boolean;
}

export interface SecurityInfo {
  auth_method: "email" | "google";
  email: string;
  two_factor_enabled: boolean;
  last_password_change: string | null;
  active_sessions: ActiveSession[];
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  auth_method: "email" | "google";
  created_at: string;
  updated_at: string | null;
}

class ProfileService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...options?.headers },
      ...options,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Request failed" }));
      throw new Error(error.detail || "Request failed");
    }
    return response.json();
  }

  // Profile
  async getProfile(): Promise<UserProfile> {
    return this.request("");
  }

  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    return this.request("", { method: "PUT", body: JSON.stringify(data) });
  }

  // Onboarding & Trading Rules
  async getOnboardingQuestions(): Promise<{ questions: OnboardingQuestion[] }> {
    return this.request("/onboarding-questions");
  }

  async submitOnboarding(responses: { question_id: string; value: any }[]): Promise<{ success: boolean; rules: TradingRules }> {
    return this.request("/onboarding", { method: "POST", body: JSON.stringify(responses) });
  }

  async getTradingRules(): Promise<TradingRules> {
    return this.request("/trading-rules");
  }

  async updateTradingRules(rules: Partial<TradingRules>): Promise<TradingRules> {
    return this.request("/trading-rules", { method: "PUT", body: JSON.stringify(rules) });
  }

  // Connected Accounts
  async getConnectedAccounts(): Promise<{ accounts: ConnectedAccount[] }> {
    return this.request("/accounts");
  }

  async addAccount(broker: string, accountId: string, platform: string, accountType: string): Promise<{ success: boolean; account: ConnectedAccount }> {
    return this.request(`/accounts?broker=${broker}&account_id=${accountId}&platform=${platform}&account_type=${accountType}`, { method: "POST" });
  }

  async getAccountDetails(accountId: string): Promise<ConnectedAccount> {
    return this.request(`/accounts/${accountId}`);
  }

  async updateAccount(accountId: string, data: { account_name?: string }): Promise<{ success: boolean; account: ConnectedAccount }> {
    return this.request(`/accounts/${accountId}`, { method: "PUT", body: JSON.stringify(data) });
  }

  async getAccountFinancials(accountId: string): Promise<AccountFinancials> {
    return this.request(`/accounts/${accountId}/financials`);
  }

  async disconnectAccount(accountId: string): Promise<{ success: boolean }> {
    return this.request(`/accounts/${accountId}/disconnect`, { method: "POST" });
  }

  async reconnectAccount(accountId: string): Promise<{ success: boolean }> {
    return this.request(`/accounts/${accountId}/reconnect`, { method: "POST" });
  }

  // Settings
  async getPrivacySettings(): Promise<PrivacySettings> {
    return this.request("/settings/privacy");
  }

  async updatePrivacySettings(settings: PrivacySettings): Promise<PrivacySettings> {
    return this.request("/settings/privacy", { method: "PUT", body: JSON.stringify(settings) });
  }

  async getAppearanceSettings(): Promise<AppearanceSettings> {
    return this.request("/settings/appearance");
  }

  async updateAppearanceSettings(settings: AppearanceSettings): Promise<AppearanceSettings> {
    return this.request("/settings/appearance", { method: "PUT", body: JSON.stringify(settings) });
  }

  async getNotificationSettings(): Promise<NotificationSettings> {
    return this.request("/settings/notifications");
  }

  async updateNotificationSettings(settings: NotificationSettings): Promise<NotificationSettings> {
    return this.request("/settings/notifications", { method: "PUT", body: JSON.stringify(settings) });
  }

  // Billing
  async getBillingPlans(): Promise<{ plans: BillingPlan[] }> {
    return this.request("/billing/plans");
  }

  async getSubscription(): Promise<UserSubscription> {
    return this.request("/billing/subscription");
  }

  async subscribeToPlan(planId: string): Promise<{ success: boolean; subscription: UserSubscription }> {
    return this.request(`/billing/subscribe/${planId}`, { method: "POST" });
  }

  // Security
  async getSecurityInfo(): Promise<SecurityInfo> {
    return this.request("/security");
  }

  async getActiveSessions(): Promise<{ sessions: ActiveSession[] }> {
    return this.request("/security/sessions");
  }

  async revokeSession(sessionId: string): Promise<{ success: boolean }> {
    return this.request(`/security/sessions/${sessionId}`, { method: "DELETE" });
  }

  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<{ success: boolean }> {
    return this.request("/security/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword, confirm_password: confirmPassword }),
    });
  }

  // Push Notifications
  async registerPushToken(token: string): Promise<{ success: boolean }> {
    return this.request(`/notifications/register-push?token=${token}`, { method: "POST" });
  }

  async sendTestNotification(): Promise<{ success: boolean }> {
    return this.request("/notifications/test", { method: "POST" });
  }
}

export const profileService = new ProfileService();
export default profileService;
