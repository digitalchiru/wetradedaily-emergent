/**
 * Strategy Vault API Service
 * Handles strategies, access requests, and licenses
 */

const API_BASE = import.meta.env.REACT_APP_BACKEND_URL || '';

// Types
export type RiskLevel = 'Low' | 'Medium' | 'High';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type LicenseStatus = 'active' | 'expired' | 'revoked';
export type AccountType = 'demo' | 'live' | 'funded';

export interface StrategyMetrics {
  return_30d: number;
  max_drawdown: number;
  win_rate: number;
  profit_factor: number;
  sharpe_ratio: number;
  avg_rr: string;
  trade_frequency: string;
  max_consecutive_loss: number;
}

export interface Strategy {
  strategy_id: string;
  name: string;
  strategy_type: string;
  market_focus: string[];
  timeframe: string;
  win_rate_range: string;
  risk_model: string;
  risk_level: RiskLevel;
  max_drawdown_range: string;
  min_capital: number;
  min_capital_display: string;
  execution_type: string;
  description: string;
  pairs: string[];
  broker_conditions: string;
  metrics: StrategyMetrics;
  logic_summary: string;
  version: string;
  is_active: boolean;
}

export interface AccessRequestCreate {
  strategy_id: string;
  full_name: string;
  email: string;
  telegram_id?: string;
  broker: string;
  account_type: AccountType;
  account_number: string;
  account_size: string;
  screenshot_url?: string;
  confirmed: boolean;
}

export interface AccessRequest {
  request_id: string;
  user_id: string;
  strategy_id: string;
  strategy_name: string;
  full_name: string;
  email: string;
  telegram_id?: string;
  broker: string;
  account_type: AccountType;
  account_number: string;
  account_size: string;
  screenshot_url?: string;
  verification_status: VerificationStatus;
  admin_notes?: string;
  created_at: string;
}

export interface License {
  license_id: string;
  user_id: string;
  user_email: string;
  strategy_id: string;
  strategy_name: string;
  account_number: string;
  broker: string;
  status: LicenseStatus;
  activated_at: string;
  expires_at: string;
  days_remaining: number;
  download_enabled: boolean;
  download_count: number;
  version: string;
}

export interface VaultStats {
  strategies_count: number;
  avg_win_rate: number;
  ib_verified_percent: number;
  license_days: number;
  active_licenses: number;
  pending_requests: number;
}

// API Service
export const strategyVaultService = {
  // Strategies
  async getStrategies(): Promise<{ strategies: Strategy[]; total: number }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/strategies`);
    if (!response.ok) throw new Error('Failed to fetch strategies');
    return response.json();
  },

  async getStrategy(strategyId: string): Promise<Strategy> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/strategies/${strategyId}`);
    if (!response.ok) throw new Error('Strategy not found');
    return response.json();
  },

  // Access Requests
  async submitAccessRequest(request: AccessRequestCreate): Promise<{
    success: boolean;
    message: string;
    request_id: string;
  }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/request-access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to submit request');
    }
    
    return response.json();
  },

  async getMyRequests(email: string): Promise<{ requests: AccessRequest[]; total: number }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/my-requests?email=${encodeURIComponent(email)}`);
    if (!response.ok) throw new Error('Failed to fetch requests');
    return response.json();
  },

  // Licenses
  async getMyLicenses(email: string): Promise<{
    licenses: License[];
    total: number;
    active_count: number;
  }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/my-licenses?email=${encodeURIComponent(email)}`);
    if (!response.ok) throw new Error('Failed to fetch licenses');
    return response.json();
  },

  async downloadStrategy(licenseId: string): Promise<{
    success: boolean;
    download_url?: string;
    expires_in_seconds: number;
    message: string;
  }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/licenses/${licenseId}/download`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to generate download link');
    }
    
    return response.json();
  },

  // Stats
  async getVaultStats(): Promise<VaultStats> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // Admin endpoints
  async adminGetRequests(status?: string): Promise<{
    requests: AccessRequest[];
    total: number;
    pending_count: number;
  }> {
    const url = status 
      ? `${API_BASE}/api/v1/strategy-vault/admin/requests?status=${status}`
      : `${API_BASE}/api/v1/strategy-vault/admin/requests`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch requests');
    return response.json();
  },

  async adminApproveRequest(requestId: string, approve: boolean, adminNotes?: string, licenseDays: number = 15): Promise<{
    success: boolean;
    message: string;
    license_id?: string;
  }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/admin/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        request_id: requestId,
        approve,
        admin_notes: adminNotes,
        license_days: licenseDays,
      }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to process request');
    }
    
    return response.json();
  },

  async adminRevokeLicense(licenseId: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE}/api/v1/strategy-vault/admin/revoke-license/${licenseId}`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to revoke license');
    }
    
    return response.json();
  },
};

export default strategyVaultService;
