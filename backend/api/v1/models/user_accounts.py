"""
User Account Models for MT5 Connections
Stores user's linked broker accounts (max 3, cannot be disconnected)
"""

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date
from enum import Enum


class LinkedAccount(BaseModel):
    """A linked MT5/MT4 account"""
    account_id: str
    broker_id: str
    broker_name: str
    server: str
    account_number: str
    account_name: str = "Trading Account"
    currency: str = "USD"
    leverage: str = "1:100"
    linked_at: datetime
    last_synced: Optional[datetime] = None
    is_active: bool = True
    
    # Account metrics (updated on sync)
    balance: float = 0
    equity: float = 0
    margin: float = 0
    free_margin: float = 0
    profit: float = 0


class UserAccountsProfile(BaseModel):
    """User's account profile with linked broker accounts"""
    user_id: str
    email: Optional[str] = None
    accounts: List[LinkedAccount] = Field(default_factory=list, max_length=3)
    created_at: datetime
    updated_at: datetime
    max_accounts: int = 3
    
    def can_add_account(self) -> bool:
        return len(self.accounts) < self.max_accounts
    
    def get_account(self, account_id: str) -> Optional[LinkedAccount]:
        return next((a for a in self.accounts if a.account_id == account_id), None)


class DailyTradingData(BaseModel):
    """Daily trading statistics for leakage tracker"""
    date: date
    trades_count: int = 0
    winning_trades: int = 0
    losing_trades: int = 0
    gross_profit: float = 0
    gross_loss: float = 0
    net_pnl: float = 0
    commission: float = 0
    swap: float = 0
    total_broker_cost: float = 0
    win_rate: float = 0
    avg_trade_size: float = 0
    largest_win: float = 0
    largest_loss: float = 0


class TradeRecord(BaseModel):
    """Individual trade record"""
    ticket: str
    symbol: str
    type: str  # BUY, SELL
    volume: float
    open_time: datetime
    close_time: Optional[datetime] = None
    open_price: float
    close_price: Optional[float] = None
    stop_loss: Optional[float] = None
    take_profit: Optional[float] = None
    profit: float = 0
    commission: float = 0
    swap: float = 0
    comment: str = ""


class TradingActivityStats(BaseModel):
    """Enhanced trading activity statistics"""
    # Volume stats
    total_trades: int = 0
    total_lots: float = 0
    avg_lot_size: float = 0
    max_lot_size: float = 0
    min_lot_size: float = 0
    
    # Time stats
    avg_trades_per_day: float = 0
    most_active_day: str = ""
    most_active_day_trades: int = 0
    most_active_hour: int = 0
    most_active_hour_trades: int = 0
    trading_days: int = 0
    
    # Symbol stats
    most_traded_symbol: str = ""
    most_traded_count: int = 0
    symbol_breakdown: dict = Field(default_factory=dict)
    
    # Session stats
    asian_session_trades: int = 0
    london_session_trades: int = 0
    ny_session_trades: int = 0


class BehaviorSnapshot(BaseModel):
    """Enhanced behavior analysis"""
    # Streak stats
    current_streak: int = 0
    current_streak_type: str = ""  # "win" or "loss"
    max_win_streak: int = 0
    max_loss_streak: int = 0
    avg_win_streak: float = 0
    avg_loss_streak: float = 0
    
    # Holding time stats
    avg_holding_time_mins: float = 0
    avg_holding_time_winners: float = 0
    avg_holding_time_losers: float = 0
    min_holding_time_mins: float = 0
    max_holding_time_mins: float = 0
    
    # Risk behavior
    avg_risk_per_trade: float = 0
    max_risk_per_trade: float = 0
    risk_reward_ratio: float = 0
    avg_win_amount: float = 0
    avg_loss_amount: float = 0
    profit_factor: float = 0
    
    # Patterns
    overtrading_days: int = 0  # Days with > 10 trades
    revenge_trade_count: int = 0  # Trades within 5 mins of a loss
    
    # Warnings
    warnings: List[str] = Field(default_factory=list)


class DateRangeFilter(BaseModel):
    """Date range for filtering data"""
    start_date: date
    end_date: date
    preset: Optional[str] = None  # "today", "week", "month", "ytd", "custom"


class AccountDataResponse(BaseModel):
    """Response with filtered account data"""
    account_id: str
    broker_name: str
    date_range: DateRangeFilter
    summary: dict
    daily_data: List[DailyTradingData]
    activity_stats: TradingActivityStats
    behavior_snapshot: BehaviorSnapshot
    recent_trades: List[TradeRecord]
