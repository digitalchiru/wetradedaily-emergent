"""
User Profile Models
Trading rules, settings, connected accounts, and billing
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime
from enum import Enum


# ============== Trading Rules ==============
class TradingRules(BaseModel):
    max_risk_per_trade: float = Field(default=2.0, ge=0.1, le=10, description="Max risk per trade in %")
    max_trades_per_day: int = Field(default=5, ge=1, le=50, description="Maximum trades allowed per day")
    max_daily_loss: float = Field(default=5.0, ge=1, le=20, description="Max daily loss in %")
    max_losing_trades_per_day: int = Field(default=3, ge=1, le=10, description="Stop trading after X losing trades")
    risk_reward_ratio: float = Field(default=2.0, ge=0.5, le=10, description="Target R:R ratio")
    trading_sessions: List[str] = Field(default=["London", "NY"], description="Preferred trading sessions")
    preferred_pairs: List[str] = Field(default=["XAUUSD", "EURUSD"], description="Favorite trading pairs")


class TradingRulesUpdate(BaseModel):
    max_risk_per_trade: Optional[float] = None
    max_trades_per_day: Optional[int] = None
    max_daily_loss: Optional[float] = None
    max_losing_trades_per_day: Optional[int] = None
    risk_reward_ratio: Optional[float] = None
    trading_sessions: Optional[List[str]] = None
    preferred_pairs: Optional[List[str]] = None


# ============== Connected Accounts ==============
class AccountStatus(str, Enum):
    CONNECTED = "connected"
    DISCONNECTED = "disconnected"
    ERROR = "error"


class ConnectedAccount(BaseModel):
    id: str
    user_id: str
    broker: str
    account_id: str
    account_name: str = ""  # User-defined friendly name
    platform: str = "MT5"  # MT4 or MT5
    account_type: str = "Real"  # Real or Demo
    status: AccountStatus = AccountStatus.CONNECTED
    # Financial details
    balance: float = 0.0
    equity: float = 0.0
    margin: float = 0.0
    free_margin: float = 0.0
    margin_level: float = 0.0
    leverage: str = "1:100"
    currency: str = "USD"
    # Metadata
    connected_at: datetime
    last_synced: Optional[datetime] = None
    server: str = ""


class AccountUpdate(BaseModel):
    account_name: Optional[str] = None


class AccountFinancials(BaseModel):
    balance: float
    equity: float
    margin: float
    free_margin: float
    margin_level: float
    leverage: str
    currency: str
    profit_today: float
    profit_week: float
    profit_month: float
    total_trades: int
    open_positions: int


# ============== Privacy Settings ==============
class PrivacySettings(BaseModel):
    show_total_pnl: bool = True
    show_win_rate: bool = True
    show_balance: bool = True
    show_equity: bool = True
    show_monthly_return: bool = True
    show_drawdown: bool = True
    public_profile: bool = False


# ============== Appearance Settings ==============
class ThemeMode(str, Enum):
    DARK = "dark"
    LIGHT = "light"
    SYSTEM = "system"


class AppearanceSettings(BaseModel):
    theme: ThemeMode = ThemeMode.DARK
    compact_mode: bool = False
    show_animations: bool = True


# ============== Notification Settings ==============
class NotificationSettings(BaseModel):
    push_enabled: bool = True
    trade_alerts: bool = True
    community_alerts: bool = True
    price_alerts: bool = True
    daily_summary: bool = True
    weekly_report: bool = True
    marketing_emails: bool = False


# ============== Billing ==============
class PlanType(str, Enum):
    FREE = "free"
    PRO_MONTHLY = "pro_monthly"
    PRO_QUARTERLY = "pro_quarterly"


class BillingPlan(BaseModel):
    id: str
    name: str
    price: float
    currency: str = "USD"
    period: str  # "monthly" or "quarterly"
    features: List[str]
    is_popular: bool = False


class UserSubscription(BaseModel):
    plan_type: PlanType = PlanType.FREE
    started_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    is_active: bool = False
    auto_renew: bool = False


# ============== Security ==============
class DeviceType(str, Enum):
    DESKTOP = "desktop"
    MOBILE = "mobile"
    TABLET = "tablet"


class ActiveSession(BaseModel):
    id: str
    device_type: DeviceType
    device_name: str
    browser: str
    ip_address: str
    location: str
    last_active: datetime
    is_current: bool = False


class AuthMethod(str, Enum):
    EMAIL = "email"
    GOOGLE = "google"


class SecurityInfo(BaseModel):
    auth_method: AuthMethod
    email: str
    two_factor_enabled: bool = False
    last_password_change: Optional[datetime] = None
    active_sessions: List[ActiveSession]


# ============== User Profile ==============
class UserProfile(BaseModel):
    id: str
    email: str
    username: str
    display_name: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    auth_method: AuthMethod = AuthMethod.EMAIL
    created_at: datetime
    updated_at: Optional[datetime] = None


class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None


class PasswordChange(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str


# ============== Full User Settings ==============
class UserSettings(BaseModel):
    trading_rules: TradingRules
    privacy: PrivacySettings
    appearance: AppearanceSettings
    notifications: NotificationSettings
    subscription: UserSubscription


# ============== Questionnaire ==============
class OnboardingQuestion(BaseModel):
    id: str
    question: str
    type: str  # "slider", "select", "multi-select", "number"
    options: Optional[List[dict]] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    step: Optional[float] = None
    default_value: Optional[any] = None
    unit: Optional[str] = None
    description: Optional[str] = None


class OnboardingResponse(BaseModel):
    question_id: str
    value: any
