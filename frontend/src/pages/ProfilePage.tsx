/**
 * Profile Page - User settings, connected accounts, billing, and security
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu, User, Settings, CreditCard, Shield, ChevronRight, Edit3,
  Camera, Sliders, Eye, EyeOff, Bell, BellOff, Moon, Sun, Monitor,
  Laptop, Smartphone, Tablet, LogOut, Check, X, Wifi, WifiOff,
  DollarSign, TrendingUp, Wallet, Lock, Key, AlertTriangle, Loader2,
  Crown, Zap, BookOpen, Target, Clock, BarChart3
} from "lucide-react";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import profileService, {
  type UserProfile, type TradingRules, type ConnectedAccount, type AccountFinancials,
  type PrivacySettings, type AppearanceSettings, type NotificationSettings,
  type BillingPlan, type UserSubscription, type SecurityInfo, type ActiveSession,
  type OnboardingQuestion
} from "@/services/profile";

type TabType = "profile" | "trading-rules" | "accounts" | "settings" | "billing" | "security";

const tabs: { id: TabType; label: string; icon: typeof User }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "trading-rules", label: "Trading Rules", icon: Target },
  { id: "accounts", label: "Connected Accounts", icon: Wallet },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "security", label: "Security", icon: Shield },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [isLoading, setIsLoading] = useState(true);

  // Profile state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});

  // Trading Rules state
  const [tradingRules, setTradingRules] = useState<TradingRules | null>(null);
  const [questions, setQuestions] = useState<OnboardingQuestion[]>([]);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);

  // Accounts state
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [accountFinancials, setAccountFinancials] = useState<AccountFinancials | null>(null);

  // Settings state
  const [privacy, setPrivacy] = useState<PrivacySettings | null>(null);
  const [appearance, setAppearance] = useState<AppearanceSettings | null>(null);
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);

  // Billing state
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);

  // Security state
  const [security, setSecurity] = useState<SecurityInfo | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      const [profileRes, rulesRes, questionsRes, accountsRes, privacyRes, appearanceRes, notificationsRes, plansRes, subscriptionRes, securityRes] = await Promise.all([
        profileService.getProfile(),
        profileService.getTradingRules(),
        profileService.getOnboardingQuestions(),
        profileService.getConnectedAccounts(),
        profileService.getPrivacySettings(),
        profileService.getAppearanceSettings(),
        profileService.getNotificationSettings(),
        profileService.getBillingPlans(),
        profileService.getSubscription(),
        profileService.getSecurityInfo(),
      ]);
      setProfile(profileRes);
      setEditedProfile(profileRes);
      setTradingRules(rulesRes);
      setQuestions(questionsRes.questions);
      setAccounts(accountsRes.accounts);
      setPrivacy(privacyRes);
      setAppearance(appearanceRes);
      setNotifications(notificationsRes);
      setPlans(plansRes.plans);
      setSubscription(subscriptionRes);
      setSecurity(securityRes);
    } catch (error) {
      console.error("Failed to load profile data:", error);
      toast.error("Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updated = await profileService.updateProfile(editedProfile);
      setProfile(updated);
      setIsEditingProfile(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const handleUpdateTradingRules = async (rules: Partial<TradingRules>) => {
    try {
      const updated = await profileService.updateTradingRules(rules);
      setTradingRules(updated);
      toast.success("Trading rules updated");
    } catch (error) {
      toast.error("Failed to update trading rules");
    }
  };

  const handlePrivacyChange = async (key: keyof PrivacySettings, value: boolean) => {
    if (!privacy) return;
    const updated = { ...privacy, [key]: value };
    setPrivacy(updated);
    try {
      await profileService.updatePrivacySettings(updated);
    } catch (error) {
      toast.error("Failed to save setting");
    }
  };

  const handleAppearanceChange = async (key: keyof AppearanceSettings, value: any) => {
    if (!appearance) return;
    const updated = { ...appearance, [key]: value };
    setAppearance(updated);
    try {
      await profileService.updateAppearanceSettings(updated);
      if (key === "theme") {
        document.documentElement.classList.toggle("light", value === "light");
        document.documentElement.classList.toggle("dark", value === "dark");
      }
    } catch (error) {
      toast.error("Failed to save setting");
    }
  };

  const handleNotificationChange = async (key: keyof NotificationSettings, value: boolean) => {
    if (!notifications) return;
    const updated = { ...notifications, [key]: value };
    setNotifications(updated);
    try {
      await profileService.updateNotificationSettings(updated);
      if (key === "push_enabled" && value) {
        // Request notification permission
        if ("Notification" in window) {
          const permission = await Notification.requestPermission();
          if (permission !== "granted") {
            toast.error("Notification permission denied");
            setNotifications({ ...updated, push_enabled: false });
          }
        }
      }
    } catch (error) {
      toast.error("Failed to save setting");
    }
  };

  const handleDisconnectAccount = async (accountId: string) => {
    try {
      await profileService.disconnectAccount(accountId);
      setAccounts(accounts.map(a => a.id === accountId ? { ...a, status: "disconnected" as const } : a));
      toast.success("Account disconnected");
    } catch (error) {
      toast.error("Failed to disconnect account");
    }
  };

  const handleReconnectAccount = async (accountId: string) => {
    try {
      await profileService.reconnectAccount(accountId);
      setAccounts(accounts.map(a => a.id === accountId ? { ...a, status: "connected" as const } : a));
      toast.success("Account reconnected");
    } catch (error) {
      toast.error("Failed to reconnect account");
    }
  };

  const loadAccountFinancials = async (accountId: string) => {
    try {
      const financials = await profileService.getAccountFinancials(accountId);
      setAccountFinancials(financials);
      setSelectedAccount(accountId);
    } catch (error) {
      toast.error("Failed to load account details");
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await profileService.revokeSession(sessionId);
      if (security) {
        setSecurity({
          ...security,
          active_sessions: security.active_sessions.filter(s => s.id !== sessionId)
        });
      }
      toast.success("Session revoked");
    } catch (error: any) {
      toast.error(error.message || "Failed to revoke session");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="profile-page">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSidebar(true)} className="p-2 -ml-2 rounded-lg hover:bg-muted/50">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <span className="font-semibold text-foreground">Profile & Settings</span>
            </div>
          </div>
        </div>
      </header>

      <div className="p-4 max-w-5xl mx-auto">
        {/* Tab Navigation */}
        <div className="flex gap-1 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && profile && (
          <div className="space-y-4" data-testid="profile-section">
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center border-2 border-primary/30">
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <User className="w-8 h-8 text-primary" />
                      )}
                    </div>
                    {isEditingProfile && (
                      <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div>
                    {isEditingProfile ? (
                      <Input
                        value={editedProfile.display_name || ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, display_name: e.target.value })}
                        className="text-lg font-bold mb-1 h-8"
                        placeholder="Display Name"
                      />
                    ) : (
                      <h2 className="text-lg font-bold text-foreground">{profile.display_name}</h2>
                    )}
                    <p className="text-xs text-muted-foreground">@{profile.username}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Member since {new Date(profile.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {!isEditingProfile ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditingProfile(true)} data-testid="edit-profile-btn">
                    <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setIsEditingProfile(false); setEditedProfile(profile); }}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleSaveProfile} data-testid="save-profile-btn">
                      Save
                    </Button>
                  </div>
                )}
              </div>

              {isEditingProfile && (
                <div className="grid gap-4 mt-4 pt-4 border-t border-border/30">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[11px] uppercase text-muted-foreground">Username</Label>
                      <Input
                        value={editedProfile.username || ""}
                        onChange={(e) => setEditedProfile({ ...editedProfile, username: e.target.value })}
                        placeholder="username"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] uppercase text-muted-foreground">Email</Label>
                      <Input value={profile.email} disabled className="opacity-50" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] uppercase text-muted-foreground">Bio</Label>
                    <Textarea
                      value={editedProfile.bio || ""}
                      onChange={(e) => setEditedProfile({ ...editedProfile, bio: e.target.value })}
                      placeholder="Tell us about your trading journey..."
                      className="resize-none h-20"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Trading Rules Tab */}
        {activeTab === "trading-rules" && tradingRules && (
          <div className="space-y-4" data-testid="trading-rules-section">
            <div className="glass-card rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Your Trading Rules</h3>
                  <p className="text-[10px] text-muted-foreground">These rules personalize your analytics and alerts</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowQuestionnaire(true)}>
                  <Sliders className="w-3.5 h-3.5 mr-1" /> Customize
                </Button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { label: "Max Risk/Trade", value: `${tradingRules.max_risk_per_trade}%`, icon: Target },
                  { label: "Max Trades/Day", value: tradingRules.max_trades_per_day.toString(), icon: BarChart3 },
                  { label: "Max Daily Loss", value: `${tradingRules.max_daily_loss}%`, icon: TrendingUp },
                  { label: "Max Losing Trades", value: tradingRules.max_losing_trades_per_day.toString(), icon: AlertTriangle },
                  { label: "Target R:R", value: `1:${tradingRules.risk_reward_ratio}`, icon: Target },
                  { label: "Sessions", value: tradingRules.trading_sessions.join(", "), icon: Clock },
                ].map((item) => (
                  <div key={item.label} className="bg-secondary/30 rounded-lg p-3 border border-border/30">
                    <div className="flex items-center gap-2 mb-1">
                      <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                      <p className="text-[10px] uppercase text-muted-foreground">{item.label}</p>
                    </div>
                    <p className="text-sm font-mono font-bold text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-border/30">
                <p className="text-[10px] uppercase text-muted-foreground mb-2">Preferred Pairs</p>
                <div className="flex flex-wrap gap-2">
                  {tradingRules.preferred_pairs.map((pair) => (
                    <span key={pair} className="text-xs px-2 py-1 rounded-md bg-primary/15 text-primary">{pair}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Questionnaire Modal */}
            {showQuestionnaire && (
              <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowQuestionnaire(false)}>
                <div className="bg-card rounded-xl p-5 max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-lg font-bold mb-4">Customize Trading Rules</h3>
                  <div className="space-y-6">
                    {questions.map((q) => (
                      <div key={q.id} className="space-y-2">
                        <Label className="text-sm font-medium">{q.question}</Label>
                        {q.description && <p className="text-[10px] text-muted-foreground">{q.description}</p>}
                        
                        {q.type === "slider" && (
                          <div className="space-y-2">
                            <Slider
                              value={[tradingRules[q.id as keyof TradingRules] as number || q.default_value]}
                              min={q.min_value}
                              max={q.max_value}
                              step={q.step}
                              onValueChange={([v]) => handleUpdateTradingRules({ [q.id]: v })}
                            />
                            <div className="flex justify-between text-[10px] text-muted-foreground">
                              <span>{q.min_value}{q.unit}</span>
                              <span className="font-mono font-bold text-foreground">
                                {tradingRules[q.id as keyof TradingRules] as number || q.default_value}{q.unit}
                              </span>
                              <span>{q.max_value}{q.unit}</span>
                            </div>
                          </div>
                        )}

                        {q.type === "select" && (
                          <Select
                            value={String(tradingRules[q.id as keyof TradingRules] || q.default_value)}
                            onValueChange={(v) => handleUpdateTradingRules({ [q.id]: parseFloat(v) || parseInt(v) })}
                          >
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {q.options?.map((opt) => (
                                <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-6" onClick={() => setShowQuestionnaire(false)}>Done</Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Connected Accounts Tab */}
        {activeTab === "accounts" && (
          <div className="space-y-4" data-testid="accounts-section">
            {accounts.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center">
                <Wallet className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-sm font-semibold mb-1">No Accounts Connected</h3>
                <p className="text-xs text-muted-foreground mb-4">Connect your MT4/MT5 account from Performance Lab</p>
                <Button onClick={() => navigate("/performance-lab")}>Connect Account</Button>
              </div>
            ) : (
              accounts.map((account) => (
                <div key={account.id} className="glass-card rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        account.status === "connected" ? "bg-primary/15" : "bg-loss/15"
                      }`}>
                        {account.status === "connected" ? <Wifi className="w-5 h-5 text-primary" /> : <WifiOff className="w-5 h-5 text-loss" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold">{account.account_name || `${account.broker} Account`}</h4>
                        <p className="text-[10px] text-muted-foreground">{account.platform} · {account.account_id}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                      account.status === "connected" ? "bg-primary/15 text-primary" : "bg-loss/15 text-loss"
                    }`}>
                      {account.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                    <div className="bg-secondary/30 rounded-lg p-2">
                      <p className="text-[9px] uppercase text-muted-foreground">Balance</p>
                      <p className="text-sm font-mono font-bold">${account.balance.toLocaleString()}</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-2">
                      <p className="text-[9px] uppercase text-muted-foreground">Equity</p>
                      <p className="text-sm font-mono font-bold text-primary">${account.equity.toLocaleString()}</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-2">
                      <p className="text-[9px] uppercase text-muted-foreground">Leverage</p>
                      <p className="text-sm font-mono font-bold">{account.leverage}</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-2">
                      <p className="text-[9px] uppercase text-muted-foreground">Server</p>
                      <p className="text-sm font-mono font-bold truncate">{account.server}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => loadAccountFinancials(account.id)}>
                      <DollarSign className="w-3.5 h-3.5 mr-1" /> Financial Details
                    </Button>
                    {account.status === "connected" ? (
                      <Button variant="outline" size="sm" className="text-loss hover:text-loss" onClick={() => handleDisconnectAccount(account.id)}>
                        <WifiOff className="w-3.5 h-3.5 mr-1" /> Disconnect
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="text-primary" onClick={() => handleReconnectAccount(account.id)}>
                        <Wifi className="w-3.5 h-3.5 mr-1" /> Reconnect
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Financial Details Modal */}
            {selectedAccount && accountFinancials && (
              <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setSelectedAccount(null)}>
                <div className="bg-card rounded-xl p-5 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-lg font-bold mb-4">Financial Details</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Balance", value: `$${accountFinancials.balance.toLocaleString()}` },
                      { label: "Equity", value: `$${accountFinancials.equity.toLocaleString()}` },
                      { label: "Margin", value: `$${accountFinancials.margin.toLocaleString()}` },
                      { label: "Free Margin", value: `$${accountFinancials.free_margin.toLocaleString()}` },
                      { label: "Today's P/L", value: `$${accountFinancials.profit_today.toLocaleString()}`, color: accountFinancials.profit_today >= 0 ? "text-primary" : "text-loss" },
                      { label: "Weekly P/L", value: `$${accountFinancials.profit_week.toLocaleString()}`, color: accountFinancials.profit_week >= 0 ? "text-primary" : "text-loss" },
                      { label: "Monthly P/L", value: `$${accountFinancials.profit_month.toLocaleString()}`, color: accountFinancials.profit_month >= 0 ? "text-primary" : "text-loss" },
                      { label: "Total Trades", value: accountFinancials.total_trades.toString() },
                      { label: "Open Positions", value: accountFinancials.open_positions.toString() },
                      { label: "Leverage", value: accountFinancials.leverage },
                    ].map((item) => (
                      <div key={item.label} className="bg-secondary/30 rounded-lg p-2">
                        <p className="text-[9px] uppercase text-muted-foreground">{item.label}</p>
                        <p className={`text-sm font-mono font-bold ${item.color || ""}`}>{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-4" onClick={() => setSelectedAccount(null)}>Close</Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && privacy && appearance && notifications && (
          <div className="space-y-4" data-testid="settings-section">
            {/* Privacy Settings */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold mb-1">Privacy Settings</h3>
              <p className="text-[10px] text-muted-foreground mb-4">Control what's visible on your dashboard</p>
              <div className="space-y-3">
                {[
                  { key: "show_total_pnl", label: "Show Total P/L", desc: "Display total profit/loss on dashboard" },
                  { key: "show_win_rate", label: "Show Win Rate", desc: "Display win rate percentage" },
                  { key: "show_balance", label: "Show Balance", desc: "Display account balance" },
                  { key: "show_equity", label: "Show Equity", desc: "Display account equity" },
                  { key: "show_monthly_return", label: "Show Monthly Return", desc: "Display monthly return percentage" },
                  { key: "show_drawdown", label: "Show Drawdown", desc: "Display current drawdown" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-xs font-medium">{item.label}</p>
                      <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={privacy[item.key as keyof PrivacySettings] as boolean}
                      onCheckedChange={(v) => handlePrivacyChange(item.key as keyof PrivacySettings, v)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Appearance Settings */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold mb-4">Appearance</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-medium mb-2 block">Theme</Label>
                  <div className="flex gap-2">
                    {[
                      { value: "dark", icon: Moon, label: "Dark" },
                      { value: "light", icon: Sun, label: "Light" },
                      { value: "system", icon: Monitor, label: "System" },
                    ].map((theme) => (
                      <button
                        key={theme.value}
                        onClick={() => handleAppearanceChange("theme", theme.value)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${
                          appearance.theme === theme.value ? "border-primary bg-primary/15 text-primary" : "border-border/30 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <theme.icon className="w-4 h-4" />
                        <span className="text-xs">{theme.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-medium">Show Animations</p>
                    <p className="text-[10px] text-muted-foreground">Enable UI animations</p>
                  </div>
                  <Switch checked={appearance.show_animations} onCheckedChange={(v) => handleAppearanceChange("show_animations", v)} />
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold mb-4">Notifications</h3>
              <div className="space-y-3">
                {[
                  { key: "push_enabled", label: "Push Notifications", desc: "Receive browser notifications" },
                  { key: "trade_alerts", label: "Trade Alerts", desc: "Get notified about community trade signals" },
                  { key: "community_alerts", label: "Community Alerts", desc: "Notifications for new posts" },
                  { key: "price_alerts", label: "Price Alerts", desc: "Get notified when price hits your levels" },
                  { key: "daily_summary", label: "Daily Summary", desc: "Receive daily performance summary" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-xs font-medium">{item.label}</p>
                      <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={notifications[item.key as keyof NotificationSettings] as boolean}
                      onCheckedChange={(v) => handleNotificationChange(item.key as keyof NotificationSettings, v)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === "billing" && subscription && (
          <div className="space-y-4" data-testid="billing-section">
            {/* Current Plan */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold mb-1">Current Plan</h3>
              <div className="flex items-center gap-3 mt-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  subscription.is_active ? "bg-primary/15" : "bg-secondary/30"
                }`}>
                  {subscription.is_active ? <Crown className="w-6 h-6 text-primary" /> : <User className="w-6 h-6 text-muted-foreground" />}
                </div>
                <div>
                  <p className="text-lg font-bold">{subscription.is_active ? "Pro" : "Free Plan"}</p>
                  {subscription.is_active && subscription.expires_at && (
                    <p className="text-[10px] text-muted-foreground">
                      Expires: {new Date(subscription.expires_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Plans */}
            <div className="grid sm:grid-cols-2 gap-4">
              {plans.map((plan) => (
                <div key={plan.id} className={`glass-card rounded-xl p-5 border-2 ${
                  plan.is_popular ? "border-primary" : "border-transparent"
                }`}>
                  {plan.is_popular && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary text-primary-foreground font-medium mb-2 inline-block">
                      Most Popular
                    </span>
                  )}
                  <h4 className="text-lg font-bold">{plan.name}</h4>
                  <div className="flex items-baseline gap-1 mt-1 mb-4">
                    <span className="text-3xl font-bold">${plan.price}</span>
                    <span className="text-xs text-muted-foreground">/{plan.period}</span>
                  </div>
                  <ul className="space-y-2 mb-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs">
                        <Check className="w-3.5 h-3.5 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full" variant={plan.is_popular ? "default" : "outline"} data-testid={`subscribe-${plan.id}`}>
                    {subscription.plan_type === plan.id ? "Current Plan" : "Subscribe"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === "security" && security && (
          <div className="space-y-4" data-testid="security-section">
            {/* Auth Method */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold mb-4">Sign-in Method</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary/30 flex items-center justify-center">
                  {security.auth_method === "google" ? (
                    <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  ) : (
                    <Key className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">{security.auth_method === "google" ? "Google Account" : "Email & Password"}</p>
                  <p className="text-xs text-muted-foreground">{security.email}</p>
                </div>
              </div>

              {security.auth_method === "email" && (
                <div className="mt-4 pt-4 border-t border-border/30">
                  <Button variant="outline" size="sm">
                    <Lock className="w-3.5 h-3.5 mr-1" /> Change Password
                  </Button>
                  {security.last_password_change && (
                    <p className="text-[10px] text-muted-foreground mt-2">
                      Last changed: {new Date(security.last_password_change).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Active Sessions */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="text-sm font-semibold mb-4">Active Sessions</h3>
              <div className="space-y-3">
                {security.active_sessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-secondary/50 flex items-center justify-center">
                        {session.device_type === "desktop" ? <Laptop className="w-4 h-4" /> :
                         session.device_type === "mobile" ? <Smartphone className="w-4 h-4" /> :
                         <Tablet className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-xs font-medium flex items-center gap-2">
                          {session.device_name}
                          {session.is_current && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/15 text-primary">This device</span>
                          )}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{session.browser} · {session.location}</p>
                        <p className="text-[10px] text-muted-foreground">
                          Last active: {new Date(session.last_active).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {!session.is_current && (
                      <Button variant="ghost" size="sm" className="text-loss" onClick={() => handleRevokeSession(session.id)}>
                        <LogOut className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
