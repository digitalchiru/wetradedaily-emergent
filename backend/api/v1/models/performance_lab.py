"""
Performance Lab Models
Trading journal, risk analytics, and performance tracking
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class TradeDirection(str, Enum):
    BUY = "buy"
    SELL = "sell"


class TradingSession(str, Enum):
    ASIA = "Asia"
    LONDON = "London"
    NEW_YORK = "NY"
    OVERLAP = "Overlap"


class JournalStatus(str, Enum):
    NEW = "NEW"
    JOURNALED = "JOURNALED"


# ============== Trade Schema ==============
class TradeBase(BaseModel):
    ticket_id: str
    symbol: str
    direction: TradeDirection
    lot_size: float
    entry_price: float
    exit_price: Optional[float] = None
    stop_loss: Optional[float] = None
    take_profit: Optional[float] = None
    open_time: datetime
    close_time: Optional[datetime] = None
    commission: float = 0.0
    swap: float = 0.0
    profit: float = 0.0
    session: Optional[TradingSession] = None
    risk_percent: Optional[float] = None
    r_multiple: Optional[float] = None
    trade_duration_minutes: Optional[int] = None


class TradeCreate(TradeBase):
    account_id: str


class TradeResponse(TradeBase):
    id: str
    account_id: str
    journal_status: JournalStatus = JournalStatus.NEW


class TradeListResponse(BaseModel):
    trades: List[TradeResponse]
    total: int
    page: int
    limit: int


# ============== MT5 Account Schema ==============
class MT5AccountBase(BaseModel):
    broker: str
    account_id: str
    account_type: str = "Real"  # Real, Demo


class MT5AccountCreate(MT5AccountBase):
    user_id: str
    investor_password: str


class MT5AccountResponse(MT5AccountBase):
    id: str
    user_id: str
    balance: float = 0.0
    equity: float = 0.0
    margin: float = 0.0
    free_margin: float = 0.0
    margin_level: float = 0.0
    is_connected: bool = False
    last_synced: Optional[datetime] = None
    health: str = "Good"


class MT5ConnectionRequest(BaseModel):
    broker: str
    account_id: str
    investor_password: str


class MT5ConnectionResponse(BaseModel):
    success: bool
    message: str
    account: Optional[MT5AccountResponse] = None


# ============== Overview Metrics ==============
class OverviewMetrics(BaseModel):
    total_return_percent: float = 0.0
    monthly_return_percent: float = 0.0
    max_drawdown_percent: float = 0.0
    current_drawdown_percent: float = 0.0
    win_rate_percent: float = 0.0
    profit_factor: float = 0.0
    avg_rr: float = 0.0
    total_trades: int = 0


class EquityCurvePoint(BaseModel):
    date: str
    equity: float
    balance: float


class OverviewResponse(BaseModel):
    metrics: OverviewMetrics
    equity_curve: List[EquityCurvePoint]


# ============== Risk Engine ==============
class RiskMetrics(BaseModel):
    risk_per_trade: float = 0.0
    lot_consistency: float = 0.0
    consecutive_losses: int = 0
    largest_single_loss_percent: float = 0.0
    margin_usage_percent: float = 0.0
    overleveraging_flag: bool = False


class BehaviorFlag(BaseModel):
    name: str
    detected: bool
    severity: str = "clear"  # clear, warning, detected
    description: Optional[str] = None


class RiskStabilityResponse(BaseModel):
    score: int = 0  # 0-100
    metrics: RiskMetrics
    behavior_flags: List[BehaviorFlag]
    recommendation: str = ""


# ============== Trade Journal ==============
class JournalEntryBase(BaseModel):
    pre_market_analysis: Optional[str] = None
    post_trade_review: Optional[str] = None
    emotions_during_trade: Optional[str] = None
    lesson_learned: Optional[str] = None
    trade_rating: int = Field(default=3, ge=1, le=5)
    checklist: Dict[str, bool] = Field(default_factory=dict)
    setup_type: Optional[str] = None
    tags: List[str] = Field(default_factory=list)


class JournalEntryCreate(JournalEntryBase):
    trade_id: str


class JournalEntryUpdate(JournalEntryBase):
    pass


class JournalEntryResponse(JournalEntryBase):
    id: str
    trade_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None


# ============== AI Insights ==============
class InsightType(str, Enum):
    SUCCESS = "success"
    WARNING = "warning"
    DANGER = "danger"
    INFO = "info"


class AIInsight(BaseModel):
    type: InsightType
    title: str
    description: str
    action: Optional[str] = None


class ConsistencyGrade(BaseModel):
    grade: str  # A-F
    score: int  # 0-100
    monthly_consistency: float
    positive_weeks: int
    negative_weeks: int
    best_month: str
    worst_month: str
    std_deviation_normalized: float


class InsightsResponse(BaseModel):
    consistency: ConsistencyGrade
    insights: List[AIInsight]


# ============== Full Performance Lab Response ==============
class PerformanceLabResponse(BaseModel):
    account: Optional[MT5AccountResponse] = None
    overview: Optional[OverviewResponse] = None
    risk: Optional[RiskStabilityResponse] = None
    insights: Optional[InsightsResponse] = None
