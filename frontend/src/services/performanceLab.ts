/**
 * Performance Lab API Service
 */

import type {
  MT5Account,
  Trade,
  OverviewMetrics,
  EquityCurvePoint,
  RiskStabilityData,
  InsightsData,
  JournalEntry,
} from "@/data/performanceLabData";

const API_BASE = `${import.meta.env.REACT_APP_BACKEND_URL || ""}/api/v1/performance-lab`;

class PerformanceLabService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Request failed" }));
      throw new Error(error.detail || "Request failed");
    }

    return response.json();
  }

  // MT5 Account
  async connectAccount(broker: string, accountId: string, password: string): Promise<{ success: boolean; message: string; account?: MT5Account }> {
    return this.request("/connect", {
      method: "POST",
      body: JSON.stringify({
        broker,
        account_id: accountId,
        investor_password: password,
      }),
    });
  }

  async getConnectedAccount(): Promise<MT5Account | null> {
    return this.request("/account");
  }

  async syncAccount(): Promise<{ success: boolean; message: string; trades_synced: number }> {
    return this.request("/sync", { method: "POST" });
  }

  // Overview
  async getOverview(): Promise<{ metrics: OverviewMetrics; equity_curve: EquityCurvePoint[] }> {
    return this.request("/overview");
  }

  // Risk
  async getRiskAnalysis(): Promise<RiskStabilityData> {
    return this.request("/risk");
  }

  // Trades
  async getTrades(page = 1, limit = 20, status?: string, symbol?: string): Promise<{
    trades: Trade[];
    total: number;
    page: number;
    limit: number;
  }> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.append("status", status);
    if (symbol) params.append("symbol", symbol);
    return this.request(`/trades?${params}`);
  }

  async getTrade(tradeId: string): Promise<Trade> {
    return this.request(`/trades/${tradeId}`);
  }

  // Journal
  async saveJournalEntry(entry: Omit<JournalEntry, "id" | "created_at" | "updated_at">): Promise<JournalEntry> {
    return this.request("/journal", {
      method: "POST",
      body: JSON.stringify(entry),
    });
  }

  async getJournalEntry(tradeId: string): Promise<JournalEntry | null> {
    return this.request(`/journal/${tradeId}`);
  }

  // Insights
  async getInsights(): Promise<InsightsData> {
    return this.request("/insights");
  }

  // Full data
  async getFullPerformanceData(): Promise<{
    account: MT5Account | null;
    overview: { metrics: OverviewMetrics; equity_curve: EquityCurvePoint[] } | null;
    risk: RiskStabilityData | null;
    insights: InsightsData | null;
  }> {
    return this.request("/full");
  }

  // Brokers
  async getSupportedBrokers(): Promise<{ brokers: { id: string; name: string; servers: string[] }[] }> {
    return this.request("/brokers");
  }

  // Checklist items
  async getChecklistItems(): Promise<{ items: string[] }> {
    return this.request("/checklist-items");
  }
}

export const performanceLabService = new PerformanceLabService();
export default performanceLabService;
