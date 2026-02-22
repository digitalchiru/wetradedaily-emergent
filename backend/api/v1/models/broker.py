"""
Broker X-Ray Data Models
Pydantic models for broker management and MT5 account connections
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime
from enum import Enum


class RegulationTier(int, Enum):
    TIER_1 = 1  # Top-tier (FCA, ASIC, SEC)
    TIER_2 = 2  # Mid-tier (CySEC, FSCA)
    TIER_3 = 3  # Offshore (SVG, Seychelles)


class BrokerBase(BaseModel):
    """Base broker information"""
    name: str
    logo_url: Optional[str] = None
    regulation: str
    regulation_tier: int = 2
    rating: float = Field(ge=0, le=5)
    
    # Trading conditions
    min_deposit: float = 0
    spread_from: float = 0
    spread_avg: float = 0
    commission: float = 0
    leverage: str = "1:100"
    max_leverage: int = 100
    
    # Trust metrics
    years_operating: int = 0
    fund_segregation: bool = True
    negative_balance_protection: bool = True
    regulatory_actions: int = 0
    
    # MT5/MT4 server info
    mt5_servers: List[str] = []
    mt4_servers: List[str] = []
    supported_platforms: List[str] = ["MT5", "MT4"]
    
    # Best for
    best_for: str = "General Trading"
    tags: List[str] = []
    
    # Execution metrics
    execution_speed: str = "Fast"
    execution_type: str = "ECN"
    swap_long_eurusd: float = 0
    swap_short_eurusd: float = 0
    worst_spread: float = 0
    nfp_spread: float = 0
    stability_score: int = 70
    margin_percentage: float = 1.0
    
    # Trust and cost scores
    trust_score: int = 0
    cost_score: int = 0
    overall_score: float = 0
    
    # Indian specific
    accepts_indian_clients: bool = True
    inr_deposit: bool = False
    deposit_methods: List[str] = []
    withdrawal_time: str = ""
    
    # Instruments
    instruments: int = 0
    forex_pairs: int = 0
    indices: int = 0
    commodities: int = 0
    crypto: int = 0
    
    class Config:
        extra = "allow"


class BrokerResponse(BrokerBase):
    """Broker response with ID"""
    id: str
    
    class Config:
        from_attributes = True
        extra = "allow"


class BrokerListResponse(BaseModel):
    """Paginated broker list response"""
    brokers: List[BrokerResponse]
    total: int
    page: int
    page_size: int


# MT5 Connection Models
class MT5ConnectionRequest(BaseModel):
    """Request to connect MT5 account"""
    broker_name: str
    server: str
    account_id: str
    investor_password: str


class MT5ConnectionResponse(BaseModel):
    """Response after connection attempt"""
    success: bool
    message: str
    connection_id: Optional[str] = None
    account_info: Optional[dict] = None


class MT5AccountInfo(BaseModel):
    """MT5 account information"""
    login: str
    name: str
    server: str
    currency: str = "USD"
    balance: float = 0
    equity: float = 0
    margin: float = 0
    free_margin: float = 0
    leverage: str = "1:100"
    profit: float = 0


class TradeHistory(BaseModel):
    """Single trade from history"""
    ticket: str
    symbol: str
    type: str
    volume: float
    open_time: datetime
    close_time: Optional[datetime] = None
    open_price: float
    close_price: Optional[float] = None
    profit: float = 0
    commission: float = 0
    swap: float = 0


class TradingStats(BaseModel):
    """Aggregated trading statistics"""
    total_trades: int = 0
    winning_trades: int = 0
    losing_trades: int = 0
    win_rate: float = 0
    net_profit: float = 0
    gross_profit: float = 0
    gross_loss: float = 0
    total_commission: float = 0
    total_swap: float = 0
    largest_win: float = 0
    largest_loss: float = 0
    avg_win: float = 0
    avg_loss: float = 0
    max_win_streak: int = 0
    max_loss_streak: int = 0
    avg_holding_time_minutes: int = 0
    most_traded_symbol: str = ""
    most_traded_count: int = 0


class UserBrokerConnection(BaseModel):
    """User's connected broker account"""
    connection_id: str
    user_id: str
    broker_name: str
    server: str
    account_id: str
    connected_at: datetime
    last_synced: Optional[datetime] = None
    is_active: bool = True
    account_info: Optional[MT5AccountInfo] = None


# Community Models
class CommunityPost(BaseModel):
    """Trade community post"""
    id: str
    author: str
    avatar: str
    title: str
    description: str
    symbol: Optional[str] = None
    direction: Optional[str] = None
    chart_url: Optional[str] = None
    likes: int = 0
    upvotes: int = 0
    created_at: datetime
    is_official: bool = False
    is_pinned: bool = False


class CommunityFeedResponse(BaseModel):
    """Community feed response"""
    posts: List[CommunityPost]
    trending_setups: List[str]
    trending_brokers: List[str]
    top_performers: List[str]
