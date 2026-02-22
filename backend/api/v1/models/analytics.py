from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid

class EventType:
    PAGE_VIEW = "page_view"
    BUTTON_CLICK = "button_click"
    FEATURE_USE = "feature_use"
    STRATEGY_VIEW = "strategy_view"
    SIGNUP_START = "signup_start"
    SIGNUP_COMPLETE = "signup_complete"
    PAYMENT_START = "payment_start"
    PAYMENT_COMPLETE = "payment_complete"
    TRADE_ROOM_ENTER = "trade_room_enter"
    SYMBOL_SELECT = "symbol_select"
    TIMEFRAME_CHANGE = "timeframe_change"
    ERROR = "error"

class AnalyticsEvent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    session_id: str
    event_type: str
    event_name: str
    event_data: Optional[Dict[str, Any]] = None
    page_url: Optional[str] = None
    referrer: Optional[str] = None
    user_agent: Optional[str] = None
    ip_address: Optional[str] = None
    device_type: Optional[str] = None  # desktop, mobile, tablet
    browser: Optional[str] = None
    os: Optional[str] = None
    country: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class AnalyticsEventCreate(BaseModel):
    session_id: str
    event_type: str
    event_name: str
    event_data: Optional[Dict[str, Any]] = None
    page_url: Optional[str] = None
    referrer: Optional[str] = None

class ConversionFunnel(BaseModel):
    landing_visits: int = 0
    signup_starts: int = 0
    signup_completes: int = 0
    payment_starts: int = 0
    payment_completes: int = 0
    date: datetime = Field(default_factory=datetime.utcnow)

class UserSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    session_id: str
    started_at: datetime = Field(default_factory=datetime.utcnow)
    ended_at: Optional[datetime] = None
    duration_seconds: Optional[int] = None
    pages_viewed: int = 0
    events_count: int = 0
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
