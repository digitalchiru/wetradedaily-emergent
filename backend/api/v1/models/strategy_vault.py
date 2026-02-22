"""
Strategy Vault Models
Database schemas for strategies, access requests, and licenses
"""

from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, date
from enum import Enum


class VerificationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class LicenseStatus(str, Enum):
    ACTIVE = "active"
    EXPIRED = "expired"
    REVOKED = "revoked"


class AccountType(str, Enum):
    DEMO = "demo"
    LIVE = "live"
    FUNDED = "funded"


class RiskLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


# ─── Strategy Models ──────────────────────────────────────────────────────────

class StrategyMetrics(BaseModel):
    return_30d: float = Field(..., description="30-day return percentage")
    max_drawdown: float = Field(..., description="Maximum drawdown percentage")
    win_rate: int = Field(..., description="Win rate percentage")
    profit_factor: float = Field(..., description="Profit factor")
    sharpe_ratio: float = Field(..., description="Sharpe ratio")
    avg_rr: str = Field(..., description="Average risk-reward ratio")
    trade_frequency: str = Field(..., description="Trade frequency")
    max_consecutive_loss: int = Field(..., description="Max consecutive losses")


class Strategy(BaseModel):
    strategy_id: str
    name: str
    strategy_type: str
    market_focus: List[str]
    timeframe: str
    win_rate_range: str
    risk_model: str
    risk_level: RiskLevel
    max_drawdown_range: str
    min_capital: int
    min_capital_display: str
    execution_type: str
    description: str
    pairs: List[str]
    broker_conditions: str
    metrics: StrategyMetrics
    logic_summary: str
    downloadable_file_url: Optional[str] = None
    version: str = "1.0.0"
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now())


# ─── Access Request Models ────────────────────────────────────────────────────

class AccessRequestCreate(BaseModel):
    strategy_id: str
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    telegram_id: Optional[str] = Field(None, max_length=50)
    broker: str
    account_type: AccountType
    account_number: str = Field(..., min_length=4, max_length=20)
    account_size: str
    screenshot_url: Optional[str] = None
    confirmed: bool = Field(..., description="User confirmed account ownership")


class AccessRequest(BaseModel):
    request_id: str
    user_id: str
    strategy_id: str
    strategy_name: str
    full_name: str
    email: str
    telegram_id: Optional[str] = None
    broker: str
    account_type: AccountType
    account_number: str
    account_size: str
    screenshot_url: Optional[str] = None
    verification_status: VerificationStatus = VerificationStatus.PENDING
    admin_notes: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now())


class AccessRequestResponse(BaseModel):
    success: bool
    message: str
    request_id: str


# ─── License Models ───────────────────────────────────────────────────────────

class License(BaseModel):
    license_id: str
    user_id: str
    user_email: str
    strategy_id: str
    strategy_name: str
    account_number: str
    broker: str
    status: LicenseStatus = LicenseStatus.ACTIVE
    activated_at: datetime
    expires_at: datetime
    days_remaining: int
    download_enabled: bool = True
    download_count: int = 0
    last_download_at: Optional[datetime] = None
    version: str = "1.0.0"


class LicenseDownloadResponse(BaseModel):
    success: bool
    download_url: Optional[str] = None
    expires_in_seconds: int = 300
    message: str


# ─── Admin Models ─────────────────────────────────────────────────────────────

class AdminApprovalRequest(BaseModel):
    request_id: str
    approve: bool
    admin_notes: Optional[str] = None
    license_days: int = 15


class AdminUploadFileRequest(BaseModel):
    strategy_id: str
    file_url: str
    version: str


# ─── Response Models ──────────────────────────────────────────────────────────

class StrategiesListResponse(BaseModel):
    strategies: List[Strategy]
    total: int


class LicensesListResponse(BaseModel):
    licenses: List[License]
    total: int
    active_count: int


class AccessRequestsListResponse(BaseModel):
    requests: List[AccessRequest]
    total: int
    pending_count: int
