from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime
import uuid

class MarketBias:
    BULLISH = "Bullish"
    BEARISH = "Bearish"
    NEUTRAL = "Neutral"

class TickerData(BaseModel):
    symbol: str
    price: float
    change: float
    change_percent: float
    high_24h: float
    low_24h: float
    volume: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class TickerResponse(BaseModel):
    tickers: List[TickerData]
    updated_at: datetime

class KeyLevel(BaseModel):
    type: str  # Liquidity, OrderBlock, FVG, etc.
    price: float
    strength: Optional[str] = None  # strong, medium, weak
    timeframe: Optional[str] = None

class RiskModel(BaseModel):
    entry_zone: List[float]  # [min, max]
    stop_loss: float
    target_1: float
    target_2: Optional[float] = None
    target_3: Optional[float] = None
    risk_reward_ratio: Optional[float] = None

class MarketStructure(BaseModel):
    symbol: str
    timeframe: str
    bias: str  # Bullish, Bearish, Neutral
    trend: str  # Uptrend, Downtrend, Ranging
    key_levels: List[KeyLevel]
    risk_model: Optional[RiskModel] = None
    confidence_score: int = Field(ge=0, le=100)
    analysis_time: datetime = Field(default_factory=datetime.utcnow)
    notes: Optional[str] = None

class LiquidityZone(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    symbol: str
    timeframe: str
    type: str  # buy_side, sell_side
    price_low: float
    price_high: float
    strength: str  # strong, medium, weak
    swept: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class FairValueGap(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    symbol: str
    timeframe: str
    type: str  # bullish, bearish
    high: float
    low: float
    filled_percent: float = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

class OrderBlock(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    symbol: str
    timeframe: str
    type: str  # bullish, bearish
    high: float
    low: float
    strength: str
    mitigated: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PremiumDiscount(BaseModel):
    symbol: str
    timeframe: str
    equilibrium: float
    premium_zone: List[float]  # [start, end]
    discount_zone: List[float]  # [start, end]
    current_zone: str  # premium, discount, equilibrium
    analysis_time: datetime = Field(default_factory=datetime.utcnow)
