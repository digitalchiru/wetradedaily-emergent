# WeTradeDaily - Complete Project Documentation

> **Institutional-Grade Trading SaaS Platform**
> 
> This document contains the complete codebase for WeTradeDaily, a full-stack trading platform built with React/TypeScript frontend and FastAPI/Python backend.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Backend Code](#backend-code)
   - [Main Server](#main-server)
   - [Database Configuration](#database-configuration)
   - [API Routes](#api-routes)
   - [Models](#models)
5. [Frontend Code](#frontend-code)
   - [App Entry & Routing](#app-entry--routing)
   - [Pages](#pages)
   - [Components](#components)
   - [Services](#services)
6. [Configuration Files](#configuration-files)
7. [Testing](#testing)

---

## Project Overview

WeTradeDaily is a comprehensive trading platform featuring:

- **Dashboard**: Bloomberg-themed command center with market tickers, stats, and feature shortcuts
- **Trade Room**: Real-time charts with SMC (Smart Money Concepts) analysis
- **Broker X-Ray**: Compare and connect to 12+ brokers
- **Strategy Vault**: Algorithmic trading strategies marketplace
- **Performance Lab**: Trading journal, risk analytics, and AI insights
- **Learning Hub**: SMC education with video lessons

---

## Technology Stack

### Frontend
- React 18 with TypeScript
- Vite (build tool)
- TailwindCSS (styling)
- Shadcn/ui (component library)
- Recharts (charts)
- Lucide React (icons)
- React Router DOM (routing)

### Backend
- FastAPI (Python web framework)
- Pydantic (data validation)
- Motor (async MongoDB driver)
- MongoDB (database)

---

## Project Structure

```
/app
├── backend/
│   ├── api/v1/
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── broker.py
│   │   │   ├── strategy_vault.py
│   │   │   └── performance_lab.py
│   │   └── routes/
│   │       ├── auth.py
│   │       ├── broker_xray.py
│   │       ├── strategy_vault.py
│   │       ├── performance_lab.py
│   │       └── dashboard.py
│   ├── core/
│   │   └── database.py
│   └── server.py
│
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── pages/
│       │   ├── Dashboard.tsx
│       │   ├── TradeRoomV2.tsx
│       │   ├── BrokerXRay.tsx
│       │   ├── StrategyWall.tsx
│       │   ├── PerformanceLab.tsx
│       │   └── LearningHub.tsx
│       ├── components/
│       │   ├── shared/
│       │   │   └── AppSidebar.tsx
│       │   ├── performance-lab/
│       │   │   ├── AccountSync.tsx
│       │   │   ├── PerformanceDashboard.tsx
│       │   │   ├── RiskAnalytics.tsx
│       │   │   ├── TradeJournal.tsx
│       │   │   └── AIInsights.tsx
│       │   └── ui/ (Shadcn components)
│       └── services/
│           ├── dashboard.ts
│           └── performanceLab.ts
│
└── memory/
    └── PRD.md
```

---

## Backend Code

### Main Server

**File: `/app/backend/server.py`**

```python
"""
WeTradeDaily - Institutional Trading Platform
Main FastAPI Server
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import os

from core.database import connect_to_mongodb, close_mongodb_connection
from api.v1.routes.health import health_router
from api.v1.routes.auth import auth_router
from api.v1.routes.broker_xray import broker_xray_router
from api.v1.routes.strategy_vault import strategy_vault_router
from api.v1.routes.performance_lab import performance_lab_router
from api.v1.routes.dashboard import dashboard_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    logger.info("Starting WeTradeDaily v1.0.0")
    await connect_to_mongodb()
    yield
    logger.info("Shutting down application...")
    await close_mongodb_connection()
    logger.info("Application shutdown complete")

app = FastAPI(
    title="WeTradeDaily API",
    description="Institutional-grade trading platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(health_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(broker_xray_router, prefix="/api/v1")
app.include_router(strategy_vault_router, prefix="/api/v1")
app.include_router(performance_lab_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {"message": "WeTradeDaily API", "version": "1.0.0"}
```

### Database Configuration

**File: `/app/backend/core/database.py`**

```python
"""
MongoDB Database Connection
"""

from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging

logger = logging.getLogger(__name__)

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "wetradedaily")

client: AsyncIOMotorClient = None
db = None

async def connect_to_mongodb():
    global client, db
    logger.info("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.brokers.create_index("name")
    await db.strategies.create_index("strategy_id", unique=True)
    
    logger.info("Connected to MongoDB successfully")

async def close_mongodb_connection():
    global client
    logger.info("Closing MongoDB connection...")
    if client:
        client.close()
    logger.info("MongoDB connection closed")

def get_database():
    return db
```

### API Routes

#### Dashboard Routes

**File: `/app/backend/api/v1/routes/dashboard.py`**

```python
"""
Dashboard Routes - Central hub for WeTradeDaily platform
"""

from fastapi import APIRouter
from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel
import random

dashboard_router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

class QuickStat(BaseModel):
    label: str
    value: str
    change: Optional[str] = None
    trend: str = "neutral"

class FeatureCard(BaseModel):
    id: str
    title: str
    description: str
    icon: str
    path: str
    stats: Optional[List[QuickStat]] = None
    badge: Optional[str] = None
    color: str = "primary"

class MarketTicker(BaseModel):
    symbol: str
    price: float
    change_percent: float

class RecentActivity(BaseModel):
    id: str
    type: str
    title: str
    description: str
    time: str
    icon: str
    color: str

class DashboardData(BaseModel):
    greeting: str
    account_summary: dict
    quick_stats: List[QuickStat]
    feature_cards: List[FeatureCard]
    market_tickers: List[MarketTicker]
    recent_activity: List[RecentActivity]
    performance_snapshot: dict

def get_greeting() -> str:
    hour = datetime.now().hour
    if hour < 12:
        return "Good Morning"
    elif hour < 17:
        return "Good Afternoon"
    return "Good Evening"

def generate_market_tickers() -> List[MarketTicker]:
    tickers = [
        ("XAUUSD", 2045.50, 0.42),
        ("EURUSD", 1.0872, -0.15),
        ("BTCUSD", 104521.30, 1.24),
        ("USDJPY", 149.85, 0.08),
        ("GBPUSD", 1.2685, -0.22),
        ("SPX500", 5892.40, 0.65),
    ]
    return [
        MarketTicker(
            symbol=t[0],
            price=t[1] + random.uniform(-10, 10) * (0.001 if "USD" in t[0] else 1),
            change_percent=t[2] + random.uniform(-0.5, 0.5)
        )
        for t in tickers
    ]

def generate_quick_stats() -> List[QuickStat]:
    return [
        QuickStat(label="Today's P/L", value="+$342.50", change="+2.8%", trend="up"),
        QuickStat(label="Win Rate", value="58%", change="+3%", trend="up"),
        QuickStat(label="Open Trades", value="3", trend="neutral"),
        QuickStat(label="Risk Score", value="74/100", change="Good", trend="up"),
    ]

def generate_feature_cards() -> List[FeatureCard]:
    return [
        FeatureCard(
            id="trade-room", title="Trade Room", description="Charts & SMC Analysis",
            icon="LineChart", path="/trade-room", color="chart-green",
            stats=[QuickStat(label="Active Pairs", value="12"), QuickStat(label="Signals Today", value="5")]
        ),
        FeatureCard(
            id="performance-lab", title="Performance Lab", description="Journal & Risk Intel",
            icon="FlaskConical", path="/performance-lab", color="primary",
            stats=[QuickStat(label="Trades", value="142"), QuickStat(label="Journaled", value="68%")]
        ),
        FeatureCard(
            id="broker-xray", title="Broker X-Ray", description="Compare & Connect",
            icon="Search", path="/broker-xray", color="chart-blue",
            stats=[QuickStat(label="Connected", value="1"), QuickStat(label="Brokers", value="12")]
        ),
        FeatureCard(
            id="strategy-vault", title="Strategy Vault", description="Algo Strategies",
            icon="Layers", path="/strategy-wall", color="chart-purple",
            stats=[QuickStat(label="Strategies", value="5"), QuickStat(label="Licensed", value="2")]
        ),
        FeatureCard(
            id="learning-hub", title="Learning Hub", description="SMC Education",
            icon="GraduationCap", path="/learning-hub", color="chart-orange",
            stats=[QuickStat(label="Progress", value="45%"), QuickStat(label="Videos", value="33")]
        ),
    ]

def generate_recent_activity() -> List[RecentActivity]:
    return [
        RecentActivity(id="a1", type="trade", title="XAUUSD Long Closed",
                      description="+$127.50 profit · 1.2R", time="2 hours ago",
                      icon="TrendingUp", color="primary"),
        RecentActivity(id="a2", type="journal", title="Journal Entry Added",
                      description="EURUSD trade analyzed", time="3 hours ago",
                      icon="BookOpen", color="chart-blue"),
        RecentActivity(id="a3", type="lesson", title="Lesson Completed",
                      description="Order Blocks Explained", time="Yesterday",
                      icon="GraduationCap", color="chart-orange"),
        RecentActivity(id="a4", type="strategy", title="Strategy Access Approved",
                      description="Liquidity Breakout Pro", time="2 days ago",
                      icon="Layers", color="chart-purple"),
    ]

@dashboard_router.get("", response_model=DashboardData)
async def get_dashboard_data():
    return DashboardData(
        greeting=get_greeting(),
        account_summary={
            "balance": 10342.50, "equity": 10520.00, "margin_used": 850.00,
            "free_margin": 9670.00, "account_type": "Real", "broker": "Exness",
            "account_id": "MT5-289401", "is_connected": True,
        },
        quick_stats=generate_quick_stats(),
        feature_cards=generate_feature_cards(),
        market_tickers=generate_market_tickers(),
        recent_activity=generate_recent_activity(),
        performance_snapshot={
            "equity_curve": [
                {"date": "Mon", "value": 10000}, {"date": "Tue", "value": 10150},
                {"date": "Wed", "value": 10080}, {"date": "Thu", "value": 10320},
                {"date": "Fri", "value": 10450}, {"date": "Today", "value": 10342},
            ],
            "weekly_stats": {
                "total_trades": 18, "winners": 11, "losers": 7,
                "pnl": "+$342.50", "best_trade": "+$185.00", "worst_trade": "-$67.20",
            }
        }
    )

@dashboard_router.get("/market-tickers")
async def get_market_tickers():
    return {"tickers": generate_market_tickers()}

@dashboard_router.get("/quick-stats")
async def get_quick_stats():
    return {"stats": generate_quick_stats()}

@dashboard_router.get("/recent-activity")
async def get_recent_activity():
    return {"activities": generate_recent_activity()}
```

#### Performance Lab Routes

**File: `/app/backend/api/v1/routes/performance_lab.py`**

```python
"""
Performance Lab Routes - Trading journal, risk analytics, performance tracking
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from datetime import datetime, timedelta
from pydantic import BaseModel, Field
from enum import Enum
import random
import math

performance_lab_router = APIRouter(prefix="/performance-lab", tags=["Performance Lab"])

# Enums
class TradeDirection(str, Enum):
    BUY = "buy"
    SELL = "sell"

class TradingSession(str, Enum):
    ASIA = "Asia"
    LONDON = "London"
    NEW_YORK = "NY"
    OVERLAP = "Overlap"

class InsightType(str, Enum):
    SUCCESS = "success"
    WARNING = "warning"
    DANGER = "danger"
    INFO = "info"

# Models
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
    severity: str = "clear"
    description: Optional[str] = None

class RiskStabilityResponse(BaseModel):
    score: int = 0
    metrics: RiskMetrics
    behavior_flags: List[BehaviorFlag]
    recommendation: str = ""

class AIInsight(BaseModel):
    type: InsightType
    title: str
    description: str
    action: Optional[str] = None

class ConsistencyGrade(BaseModel):
    grade: str
    score: int
    monthly_consistency: float
    positive_weeks: int
    negative_weeks: int
    best_month: str
    worst_month: str
    std_deviation_normalized: float

class InsightsResponse(BaseModel):
    consistency: ConsistencyGrade
    insights: List[AIInsight]

class MT5AccountResponse(BaseModel):
    id: str
    user_id: str
    broker: str
    account_id: str
    account_type: str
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

class JournalEntryCreate(BaseModel):
    trade_id: str
    pre_market_analysis: Optional[str] = None
    post_trade_review: Optional[str] = None
    emotions_during_trade: Optional[str] = None
    lesson_learned: Optional[str] = None
    trade_rating: int = Field(default=3, ge=1, le=5)
    checklist: dict = Field(default_factory=dict)
    setup_type: Optional[str] = None
    tags: List[str] = Field(default_factory=list)

# Mock data storage
_mock_trades = []
_mock_journals = {}
_mock_account = None

def generate_mock_trades() -> List[dict]:
    """Generate realistic mock trades"""
    symbols = ["XAUUSD", "XAGUSD", "EURUSD", "GBPUSD", "USDJPY", "BTCUSD"]
    trades = []
    base_time = datetime.now() - timedelta(days=30)
    
    for i in range(50):
        symbol = random.choice(symbols)
        direction = random.choice(["buy", "sell"])
        lot_size = round(random.uniform(0.01, 0.5), 2)
        
        if symbol == "XAUUSD":
            entry = round(random.uniform(1900, 2100), 2)
            movement = random.uniform(-50, 50)
        elif symbol in ["EURUSD", "GBPUSD"]:
            entry = round(random.uniform(1.05, 1.30), 5)
            movement = random.uniform(-0.01, 0.01)
        else:
            entry = round(random.uniform(90000, 110000), 2)
            movement = random.uniform(-2000, 2000)
        
        exit_price = round(entry + (movement if direction == "buy" else -movement), 5)
        profit = round((exit_price - entry) * lot_size * 100 if direction == "buy" else (entry - exit_price) * lot_size * 100, 2)
        
        open_time = base_time + timedelta(hours=random.randint(0, 720))
        duration = random.randint(5, 480)
        
        hour = open_time.hour
        session = "Asia" if hour < 8 else "London" if hour < 13 else "Overlap" if hour < 17 else "NY"
        
        trades.append({
            "id": f"t{i+1}", "ticket_id": str(100000 + i), "account_id": "MT5-289401",
            "symbol": symbol, "direction": direction, "lot_size": lot_size,
            "entry_price": entry, "exit_price": exit_price,
            "open_time": open_time.isoformat(), "close_time": (open_time + timedelta(minutes=duration)).isoformat(),
            "commission": round(-lot_size * 7, 2), "swap": round(random.uniform(-2, 0.5), 2),
            "profit": profit, "session": session,
            "risk_percent": round(random.uniform(0.5, 3), 2),
            "r_multiple": round(profit / (abs(profit) + 10) * random.uniform(0.5, 3), 2) if profit != 0 else 0,
            "trade_duration_minutes": duration, "journal_status": "NEW"
        })
    
    return sorted(trades, key=lambda x: x["open_time"], reverse=True)

_mock_trades = generate_mock_trades()

def calculate_metrics(trades: List[dict]) -> OverviewMetrics:
    if not trades:
        return OverviewMetrics()
    
    total_trades = len(trades)
    wins = [t for t in trades if t["profit"] > 0]
    losses = [t for t in trades if t["profit"] <= 0]
    
    gross_profit = sum(t["profit"] for t in wins) if wins else 0
    gross_loss = abs(sum(t["profit"] for t in losses)) if losses else 1
    
    total_profit = sum(t["profit"] for t in trades)
    total_return = round((total_profit / 10000) * 100, 2)
    
    equity = 10000
    peak = 10000
    max_dd = 0
    for t in sorted(trades, key=lambda x: x["close_time"]):
        equity += t["profit"]
        if equity > peak:
            peak = equity
        dd = ((peak - equity) / peak) * 100
        if dd > max_dd:
            max_dd = dd
    
    return OverviewMetrics(
        total_return_percent=total_return,
        monthly_return_percent=total_return,
        max_drawdown_percent=round(max_dd, 2),
        current_drawdown_percent=round(((peak - equity) / peak) * 100, 2),
        win_rate_percent=round((len(wins) / total_trades) * 100, 1),
        profit_factor=round(gross_profit / gross_loss, 2) if gross_loss > 0 else 0,
        avg_rr=round(sum(t["r_multiple"] for t in trades) / total_trades, 2),
        total_trades=total_trades
    )

@performance_lab_router.post("/connect", response_model=MT5ConnectionResponse)
async def connect_mt5_account(request: MT5ConnectionRequest):
    global _mock_account
    _mock_account = {
        "id": f"acc_{request.account_id}", "user_id": "demo_user",
        "broker": request.broker, "account_id": request.account_id,
        "account_type": "Real", "balance": 10200.00, "equity": 10350.00,
        "margin": 850.00, "free_margin": 9500.00, "margin_level": 1217.65,
        "is_connected": True, "last_synced": datetime.now().isoformat(), "health": "Good"
    }
    return MT5ConnectionResponse(
        success=True,
        message=f"Successfully connected to {request.broker} account {request.account_id}",
        account=MT5AccountResponse(**_mock_account)
    )

@performance_lab_router.get("/account")
async def get_connected_account():
    if _mock_account:
        _mock_account["last_synced"] = datetime.now().isoformat()
        return MT5AccountResponse(**_mock_account)
    return None

@performance_lab_router.get("/overview")
async def get_overview():
    metrics = calculate_metrics(_mock_trades)
    equity_curve = []
    equity = 10000.0
    
    from collections import defaultdict
    daily_pnl = defaultdict(float)
    for t in sorted(_mock_trades, key=lambda x: x["close_time"]):
        date = t["close_time"][:10]
        daily_pnl[date] += t["profit"]
    
    for date in sorted(daily_pnl.keys())[-15:]:
        equity += daily_pnl[date]
        equity_curve.append(EquityCurvePoint(
            date=datetime.fromisoformat(date).strftime("%b %d"),
            equity=round(equity, 2),
            balance=round(equity * 0.95, 2)
        ))
    
    return {"metrics": metrics, "equity_curve": equity_curve}

@performance_lab_router.get("/risk")
async def get_risk_analysis():
    if not _mock_trades:
        return RiskStabilityResponse(score=50, metrics=RiskMetrics(), behavior_flags=[], recommendation="Connect your MT5 account")
    
    avg_risk = sum(t["risk_percent"] for t in _mock_trades) / len(_mock_trades)
    lot_sizes = [t["lot_size"] for t in _mock_trades]
    avg_lot = sum(lot_sizes) / len(lot_sizes)
    variance = sum((x - avg_lot) ** 2 for x in lot_sizes) / len(lot_sizes)
    lot_consistency = max(0, 100 - (math.sqrt(variance) / avg_lot * 100)) if avg_lot > 0 else 50
    
    max_consec_losses = 0
    current_losses = 0
    for t in sorted(_mock_trades, key=lambda x: x["close_time"]):
        if t["profit"] < 0:
            current_losses += 1
            max_consec_losses = max(max_consec_losses, current_losses)
        else:
            current_losses = 0
    
    overleveraging = any(t["lot_size"] > avg_lot * 2 for t in _mock_trades)
    score = int(min(100, max(0, 100 - avg_risk * 10 - max_consec_losses * 5 + lot_consistency * 0.3)))
    
    return RiskStabilityResponse(
        score=score,
        metrics=RiskMetrics(
            risk_per_trade=round(avg_risk, 2),
            lot_consistency=round(lot_consistency, 1),
            consecutive_losses=max_consec_losses,
            largest_single_loss_percent=round(abs(min(t["profit"] for t in _mock_trades)) / 100, 2),
            margin_usage_percent=round(random.uniform(25, 55), 1),
            overleveraging_flag=overleveraging
        ),
        behavior_flags=[
            BehaviorFlag(name="Martingale Pattern", detected=False, severity="clear"),
            BehaviorFlag(name="Revenge Trading", detected=max_consec_losses >= 3, severity="detected" if max_consec_losses >= 3 else "clear"),
            BehaviorFlag(name="Overtrading", detected=len(_mock_trades) > 100, severity="warning" if len(_mock_trades) > 80 else "clear"),
            BehaviorFlag(name="Lot Spike", detected=overleveraging, severity="detected" if overleveraging else "clear"),
        ],
        recommendation="Your risk management is solid." if score >= 70 else "Consider reducing position sizes."
    )

@performance_lab_router.get("/trades")
async def get_trades(page: int = 1, limit: int = 20, status: Optional[str] = None):
    trades = _mock_trades.copy()
    if status:
        trades = [t for t in trades if t.get("journal_status") == status]
    
    for t in trades:
        t["journal_status"] = "JOURNALED" if t["id"] in _mock_journals else "NEW"
    
    total = len(trades)
    start = (page - 1) * limit
    return {"trades": trades[start:start + limit], "total": total, "page": page, "limit": limit}

@performance_lab_router.post("/journal")
async def create_journal_entry(entry: JournalEntryCreate):
    journal_id = f"j_{entry.trade_id}"
    now = datetime.now()
    journal_data = {
        "id": journal_id, "trade_id": entry.trade_id,
        "pre_market_analysis": entry.pre_market_analysis,
        "post_trade_review": entry.post_trade_review,
        "emotions_during_trade": entry.emotions_during_trade,
        "lesson_learned": entry.lesson_learned,
        "trade_rating": entry.trade_rating,
        "checklist": entry.checklist,
        "setup_type": entry.setup_type,
        "tags": entry.tags,
        "created_at": now.isoformat(),
        "updated_at": now.isoformat()
    }
    _mock_journals[entry.trade_id] = journal_data
    return journal_data

@performance_lab_router.get("/journal/{trade_id}")
async def get_journal_entry(trade_id: str):
    return _mock_journals.get(trade_id)

@performance_lab_router.get("/insights")
async def get_insights():
    insights = [
        AIInsight(type=InsightType.SUCCESS, title="London Session Edge",
                 description="You perform 69% better during the London session — focus your trading window.",
                 action="Consider prioritizing London session trades"),
        AIInsight(type=InsightType.INFO, title="EURUSD Strong Edge",
                 description="Your EURUSD setups have 66% win rate — this is your strongest edge.",
                 action="Focus on EURUSD setups"),
        AIInsight(type=InsightType.WARNING, title="Low R:R Ratio",
                 description="Your R:R drops below 1.2 after consecutive losses — consider pausing after loss streaks.",
                 action="Set a rule to stop trading after 3 consecutive losses"),
    ]
    
    positive_weeks = random.randint(10, 14)
    negative_weeks = random.randint(4, 8)
    monthly_consistency = (positive_weeks / (positive_weeks + negative_weeks)) * 100
    grade = "A" if monthly_consistency >= 90 else "B" if monthly_consistency >= 75 else "C" if monthly_consistency >= 60 else "D"
    
    return InsightsResponse(
        consistency=ConsistencyGrade(
            grade=grade, score=int(monthly_consistency),
            monthly_consistency=round(monthly_consistency, 1),
            positive_weeks=positive_weeks, negative_weeks=negative_weeks,
            best_month=f"+{round(random.uniform(5, 12), 1)}%",
            worst_month=f"-{round(random.uniform(2, 5), 1)}%",
            std_deviation_normalized=round(random.uniform(0.1, 0.3), 2)
        ),
        insights=insights
    )

@performance_lab_router.get("/brokers")
async def get_supported_brokers():
    return {
        "brokers": [
            {"id": "exness", "name": "Exness", "servers": ["Exness-Real", "Exness-Demo"]},
            {"id": "icmarkets", "name": "IC Markets", "servers": ["ICMarketsSC-Live"]},
            {"id": "pepperstone", "name": "Pepperstone", "servers": ["Pepperstone-Edge-Live"]},
            {"id": "xm", "name": "XM Global", "servers": ["XMGlobal-Real"]},
        ]
    }
```

---

## Frontend Code

### App Entry & Routing

**File: `/app/frontend/src/App.tsx`**

```tsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';

// Lazy load pages
const LandingPage = lazy(() => import('./pages/LandingPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const TradeRoomV2 = lazy(() => import('./pages/TradeRoomV2'));
const BrokerXRay = lazy(() => import('./pages/BrokerXRay'));
const StrategyWall = lazy(() => import('./pages/StrategyWall'));
const PerformanceLab = lazy(() => import('./pages/PerformanceLab'));
const LearningHub = lazy(() => import('./pages/LearningHub'));

function App() {
  return (
    <Router>
      <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/trade-room" element={<TradeRoomV2 />} />
          <Route path="/broker-xray" element={<BrokerXRay />} />
          <Route path="/strategy-wall" element={<StrategyWall />} />
          <Route path="/performance-lab" element={<PerformanceLab />} />
          <Route path="/learning-hub" element={<LearningHub />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toaster />
    </Router>
  );
}

export default App;
```

### Pages

#### Dashboard Page (Bloomberg-Themed)

**File: `/app/frontend/src/pages/Dashboard.tsx`**

```tsx
/**
 * Dashboard - Bloomberg-Themed Trading Command Center
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu, Bell, TrendingUp, TrendingDown, Minus,
  LineChart, FlaskConical, Search, Layers, GraduationCap,
  BookOpen, ChevronRight, Wallet, RefreshCw, Activity, Zap
} from "lucide-react";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import dashboardService, { type DashboardData } from "@/services/dashboard";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LineChart, FlaskConical, Search, Layers, GraduationCap, TrendingUp, BookOpen, Activity
};

const colorMap: Record<string, string> = {
  "primary": "bg-primary/15 text-primary border-primary/30",
  "chart-green": "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  "chart-blue": "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "chart-purple": "bg-purple-500/15 text-purple-400 border-purple-500/30",
  "chart-orange": "bg-orange-500/15 text-orange-400 border-orange-500/30",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const dashboardData = await dashboardService.getDashboardData();
      setData(dashboardData);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number, symbol: string) => {
    if (symbol.includes("JPY")) return price.toFixed(2);
    if (symbol.includes("BTC")) return price.toLocaleString(undefined, { maximumFractionDigits: 0 });
    return price.toFixed(symbol.includes("XAU") ? 2 : 5);
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === "up") return <TrendingUp className="w-3 h-3 text-primary" />;
    if (trend === "down") return <TrendingDown className="w-3 h-3 text-loss" />;
    return <Minus className="w-3 h-3 text-muted-foreground" />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard-page">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />

      {/* Market Ticker Bar */}
      <div className="bg-card/95 border-b border-border/30 overflow-hidden">
        <div className="flex animate-ticker">
          {[...(data?.market_tickers || []), ...(data?.market_tickers || [])].map((ticker, i) => (
            <div key={`${ticker.symbol}-${i}`} className="flex items-center gap-2 px-4 py-1.5 border-r border-border/20 shrink-0">
              <span className="text-[10px] font-medium text-muted-foreground">{ticker.symbol}</span>
              <span className="text-xs font-mono font-semibold text-foreground">
                {formatPrice(ticker.price, ticker.symbol)}
              </span>
              <span className={`text-[10px] font-mono ${ticker.change_percent >= 0 ? "text-primary" : "text-loss"}`}>
                {ticker.change_percent >= 0 ? "+" : ""}{ticker.change_percent.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSidebar(true)} className="p-2 -ml-2 rounded-lg hover:bg-muted/50">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-foreground">{data?.greeting}, Trader</h1>
              <p className="text-[10px] text-muted-foreground font-mono">
                {currentTime.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} · {currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadDashboard} className="p-2 rounded-lg hover:bg-muted/50">
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="p-2 rounded-lg hover:bg-muted/50 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-4 max-w-7xl mx-auto space-y-4">
        {/* Account Summary + Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Account Card */}
          <div className="glass-card rounded-xl p-4 border border-border/30">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Trading Account</p>
                  <p className="text-[10px] text-muted-foreground">{data?.account_summary?.broker} · {data?.account_summary?.account_id}</p>
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
                {data?.account_summary?.account_type}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-secondary/30 rounded-lg p-2">
                <p className="text-[9px] uppercase text-muted-foreground">Balance</p>
                <p className="text-sm font-mono font-bold text-foreground">${data?.account_summary?.balance?.toLocaleString()}</p>
              </div>
              <div className="bg-secondary/30 rounded-lg p-2">
                <p className="text-[9px] uppercase text-muted-foreground">Equity</p>
                <p className="text-sm font-mono font-bold text-primary">${data?.account_summary?.equity?.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {data?.quick_stats?.map((stat, i) => (
              <div key={i} className="glass-card rounded-xl p-3 border border-border/30">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                  <TrendIcon trend={stat.trend} />
                </div>
                <p className={`text-lg font-mono font-bold ${stat.trend === "up" ? "text-primary" : stat.trend === "down" ? "text-loss" : "text-foreground"}`}>
                  {stat.value}
                </p>
                {stat.change && <p className={`text-[10px] ${stat.trend === "up" ? "text-primary" : "text-muted-foreground"}`}>{stat.change}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Mini Chart + Feature Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Mini Performance Chart */}
          <div className="glass-card rounded-xl p-4 border border-border/30">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-foreground">This Week</p>
              <span className="text-[10px] font-mono text-primary">{data?.performance_snapshot?.weekly_stats?.pnl}</span>
            </div>
            <div className="h-[80px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.performance_snapshot?.equity_curve || []}>
                  <defs>
                    <linearGradient id="miniGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" hide />
                  <YAxis hide domain={["dataMin - 50", "dataMax + 50"]} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 10 }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Equity"]} />
                  <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" fill="url(#miniGradient)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-2 text-[9px] text-muted-foreground">
              <span>{data?.performance_snapshot?.weekly_stats?.winners}W / {data?.performance_snapshot?.weekly_stats?.losers}L</span>
              <span>{data?.performance_snapshot?.weekly_stats?.total_trades} trades</span>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data?.feature_cards?.slice(0, 3).map((card) => {
              const Icon = iconMap[card.icon] || Activity;
              const colorClass = colorMap[card.color] || colorMap.primary;
              return (
                <button key={card.id} onClick={() => navigate(card.path)}
                  className={`glass-card rounded-xl p-4 border text-left transition-all hover:scale-[1.02] hover:shadow-lg ${colorClass.split(" ")[2]}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass.split(" ").slice(0, 2).join(" ")}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-0.5">{card.title}</h3>
                  <p className="text-[10px] text-muted-foreground mb-2">{card.description}</p>
                  {card.stats && (
                    <div className="flex gap-3">
                      {card.stats.map((stat, j) => (
                        <div key={j}>
                          <p className="text-xs font-mono font-bold text-foreground">{stat.value}</p>
                          <p className="text-[9px] text-muted-foreground">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* More Features + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 grid grid-cols-2 gap-3">
            {data?.feature_cards?.slice(3).map((card) => {
              const Icon = iconMap[card.icon] || Activity;
              const colorClass = colorMap[card.color] || colorMap.primary;
              return (
                <button key={card.id} onClick={() => navigate(card.path)}
                  className={`glass-card rounded-xl p-3 border text-left transition-all hover:scale-[1.02] ${colorClass.split(" ")[2]}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${colorClass.split(" ").slice(0, 2).join(" ")}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-semibold text-foreground truncate">{card.title}</h3>
                      <p className="text-[9px] text-muted-foreground truncate">{card.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Recent Activity */}
          <div className="glass-card rounded-xl p-4 border border-border/30">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-foreground">Recent Activity</p>
              <Zap className="w-3.5 h-3.5 text-warn" />
            </div>
            <div className="space-y-2">
              {data?.recent_activity?.map((activity) => {
                const Icon = iconMap[activity.icon] || Activity;
                return (
                  <div key={activity.id} className="flex items-start gap-2 p-2 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors">
                    <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      activity.color === "primary" ? "bg-primary/15 text-primary" :
                      activity.color === "chart-blue" ? "bg-blue-500/15 text-blue-400" :
                      activity.color === "chart-orange" ? "bg-orange-500/15 text-orange-400" :
                      "bg-purple-500/15 text-purple-400"
                    }`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-foreground truncate">{activity.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{activity.description}</p>
                    </div>
                    <span className="text-[9px] text-muted-foreground shrink-0">{activity.time}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-ticker { animation: ticker 30s linear infinite; }
        .animate-ticker:hover { animation-play-state: paused; }
      `}</style>
    </div>
  );
}
```

#### Performance Lab Page

**File: `/app/frontend/src/pages/PerformanceLab.tsx`**

```tsx
/**
 * Performance Lab - Trading Journal & Risk Intelligence System
 */

import { useState, useEffect, useCallback } from "react";
import { FlaskConical, Menu, LayoutGrid, Shield, BookOpen, Sparkles, RefreshCw, Loader2 } from "lucide-react";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { toast } from "sonner";
import AccountSync from "@/components/performance-lab/AccountSync";
import PerformanceDashboard from "@/components/performance-lab/PerformanceDashboard";
import RiskAnalytics from "@/components/performance-lab/RiskAnalytics";
import TradeJournal from "@/components/performance-lab/TradeJournal";
import AIInsights from "@/components/performance-lab/AIInsights";
import performanceLabService from "@/services/performanceLab";
import type { MT5Account, OverviewMetrics, EquityCurvePoint, RiskStabilityData, InsightsData } from "@/data/performanceLabData";

type TabType = "overview" | "risk" | "journal" | "insights";

const tabs: { id: TabType; label: string; icon: typeof LayoutGrid }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "risk", label: "Risk", icon: Shield },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "insights", label: "Insights", icon: Sparkles },
];

export default function PerformanceLab() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [account, setAccount] = useState<MT5Account | null>(null);
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [equityCurve, setEquityCurve] = useState<EquityCurvePoint[]>([]);
  const [riskData, setRiskData] = useState<RiskStabilityData | null>(null);
  const [insightsData, setInsightsData] = useState<InsightsData | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const loadAllData = useCallback(async () => {
    if (!account?.is_connected) return;
    try {
      setIsLoadingData(true);
      const [overviewRes, riskRes, insightsRes] = await Promise.all([
        performanceLabService.getOverview(),
        performanceLabService.getRiskAnalysis(),
        performanceLabService.getInsights(),
      ]);
      setMetrics(overviewRes.metrics);
      setEquityCurve(overviewRes.equity_curve);
      setRiskData(riskRes);
      setInsightsData(insightsRes);
    } catch (error) {
      toast.error("Failed to load performance data");
    } finally {
      setIsLoadingData(false);
    }
  }, [account?.is_connected]);

  useEffect(() => {
    if (account?.is_connected) loadAllData();
  }, [account?.is_connected, loadAllData]);

  const handleConnect = async (broker: string, accountId: string, password: string) => {
    try {
      setIsConnecting(true);
      const response = await performanceLabService.connectAccount(broker, accountId, password);
      if (response.success && response.account) {
        setAccount(response.account);
        toast.success(response.message);
      }
    } catch (error) {
      toast.error("Failed to connect account");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      const response = await performanceLabService.syncAccount();
      if (response.success) {
        toast.success(`Synced ${response.trades_synced} trades`);
        await loadAllData();
      }
    } catch (error) {
      toast.error("Failed to sync account");
    } finally {
      setIsSyncing(false);
    }
  };

  const isConnected = account?.is_connected ?? false;

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      <header className="sticky top-0 z-30 border-b border-border/30 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSidebar(true)} className="p-2 -ml-2 rounded-lg hover:bg-muted/50">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                <FlaskConical className="w-4 h-4 text-primary" />
              </div>
              <div>
                <span className="font-semibold text-foreground">Performance Lab</span>
                <p className="text-[10px] text-muted-foreground hidden sm:block">Measure. Improve. Stabilize.</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="p-4 max-w-6xl mx-auto space-y-4">
        <AccountSync account={account} onConnect={handleConnect} onSync={handleSync} isConnecting={isConnecting} isSyncing={isSyncing} />

        {isConnected && (
          <>
            <div className="flex gap-1 bg-secondary/30 p-1 rounded-lg">
              {tabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                    activeTab === tab.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}>
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="min-h-[400px]">
              {activeTab === "overview" && <PerformanceDashboard metrics={metrics} equityCurve={equityCurve} isLoading={isLoadingData} />}
              {activeTab === "risk" && <RiskAnalytics data={riskData} isLoading={isLoadingData} />}
              {activeTab === "journal" && <TradeJournal isConnected={isConnected} />}
              {activeTab === "insights" && <AIInsights data={insightsData} isLoading={isLoadingData} />}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
```

### Components

#### App Sidebar

**File: `/app/frontend/src/components/shared/AppSidebar.tsx`**

```tsx
/**
 * Unified App Sidebar - Consistent navigation across all pages
 */

import { useNavigate, useLocation } from 'react-router-dom';
import { X, LayoutDashboard, LineChart, Search, Layers, BarChart2, GraduationCap, Wallet, Bell, Settings, LogOut } from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', description: 'Overview & analytics' },
  { id: 'trade-room', label: 'Trade Room', icon: LineChart, path: '/trade-room', description: 'Charts & SMC analysis' },
  { id: 'broker-xray', label: 'Broker X-Ray', icon: Search, path: '/broker-xray', description: 'Compare & connect brokers' },
  { id: 'strategy-vault', label: 'Strategy Vault', icon: Layers, path: '/strategy-wall', description: 'Algo strategies & licenses' },
  { id: 'performance-lab', label: 'Performance Lab', icon: BarChart2, path: '/performance-lab', description: 'Trading journal & risk intel' },
  { id: 'learning-hub', label: 'Learning Hub', icon: GraduationCap, path: '/learning-hub', description: 'SMC education & tutorials' },
];

const quickActions = [
  { id: 'wallet', label: 'Connected Wallet', icon: Wallet },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppSidebar = ({ isOpen, onClose }: AppSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={onClose} />}

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-72 bg-card border-r border-border/30 z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">W</span>
            </div>
            <span className="font-bold text-foreground">WeTradeDaily</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Navigation */}
        <div className="p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 mb-2">Trading Suite</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button key={item.id} onClick={() => handleNavClick(item.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                    isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }`}>
                  <item.icon className="w-4.5 h-4.5" />
                  <div className="text-left flex-1">
                    <span className="text-sm font-medium block">{item.label}</span>
                    <span className="text-[10px] opacity-70">{item.description}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick Actions */}
        <div className="p-3 border-t border-border/30">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 mb-2">Quick Actions</p>
          <div className="space-y-1">
            {quickActions.map((action) => (
              <button key={action.id} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors">
                <action.icon className="w-4 h-4" />
                <span className="text-sm">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-border/30">
          <button onClick={() => { navigate('/'); onClose(); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-loss hover:bg-loss/10 transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
};
```

### Services

#### Dashboard Service

**File: `/app/frontend/src/services/dashboard.ts`**

```typescript
/**
 * Dashboard Service - API calls for the main dashboard
 */

const API_BASE = `${import.meta.env.REACT_APP_BACKEND_URL || ""}/api/v1/dashboard`;

export interface QuickStat {
  label: string;
  value: string;
  change?: string;
  trend: "up" | "down" | "neutral";
}

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  stats?: QuickStat[];
  badge?: string;
  color: string;
}

export interface MarketTicker {
  symbol: string;
  price: number;
  change_percent: number;
}

export interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
  icon: string;
  color: string;
}

export interface PerformanceSnapshot {
  equity_curve: { date: string; value: number }[];
  weekly_stats: {
    total_trades: number;
    winners: number;
    losers: number;
    pnl: string;
    best_trade: string;
    worst_trade: string;
  };
}

export interface DashboardData {
  greeting: string;
  account_summary: {
    balance: number;
    equity: number;
    margin_used: number;
    free_margin: number;
    account_type: string;
    broker: string;
    account_id: string;
    is_connected: boolean;
  };
  quick_stats: QuickStat[];
  feature_cards: FeatureCard[];
  market_tickers: MarketTicker[];
  recent_activity: RecentActivity[];
  performance_snapshot: PerformanceSnapshot;
}

class DashboardService {
  private async request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Request failed");
    return response.json();
  }

  async getDashboardData(): Promise<DashboardData> {
    return this.request("");
  }

  async getMarketTickers(): Promise<{ tickers: MarketTicker[] }> {
    return this.request("/market-tickers");
  }

  async getQuickStats(): Promise<{ stats: QuickStat[] }> {
    return this.request("/quick-stats");
  }

  async getRecentActivity(): Promise<{ activities: RecentActivity[] }> {
    return this.request("/recent-activity");
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;
```

#### Performance Lab Service

**File: `/app/frontend/src/services/performanceLab.ts`**

```typescript
/**
 * Performance Lab API Service
 */

import type { MT5Account, Trade, OverviewMetrics, EquityCurvePoint, RiskStabilityData, InsightsData, JournalEntry } from "@/data/performanceLabData";

const API_BASE = `${import.meta.env.REACT_APP_BACKEND_URL || ""}/api/v1/performance-lab`;

class PerformanceLabService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...options?.headers },
      ...options,
    });
    if (!response.ok) throw new Error("Request failed");
    return response.json();
  }

  async connectAccount(broker: string, accountId: string, password: string): Promise<{ success: boolean; message: string; account?: MT5Account }> {
    return this.request("/connect", {
      method: "POST",
      body: JSON.stringify({ broker, account_id: accountId, investor_password: password }),
    });
  }

  async getConnectedAccount(): Promise<MT5Account | null> {
    return this.request("/account");
  }

  async syncAccount(): Promise<{ success: boolean; message: string; trades_synced: number }> {
    return this.request("/sync", { method: "POST" });
  }

  async getOverview(): Promise<{ metrics: OverviewMetrics; equity_curve: EquityCurvePoint[] }> {
    return this.request("/overview");
  }

  async getRiskAnalysis(): Promise<RiskStabilityData> {
    return this.request("/risk");
  }

  async getTrades(page = 1, limit = 20, status?: string): Promise<{ trades: Trade[]; total: number; page: number; limit: number }> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.append("status", status);
    return this.request(`/trades?${params}`);
  }

  async saveJournalEntry(entry: Omit<JournalEntry, "id" | "created_at" | "updated_at">): Promise<JournalEntry> {
    return this.request("/journal", { method: "POST", body: JSON.stringify(entry) });
  }

  async getJournalEntry(tradeId: string): Promise<JournalEntry | null> {
    return this.request(`/journal/${tradeId}`);
  }

  async getInsights(): Promise<InsightsData> {
    return this.request("/insights");
  }

  async getSupportedBrokers(): Promise<{ brokers: { id: string; name: string; servers: string[] }[] }> {
    return this.request("/brokers");
  }
}

export const performanceLabService = new PerformanceLabService();
export default performanceLabService;
```

---

## Configuration Files

### Backend Requirements

**File: `/app/backend/requirements.txt`**

```
fastapi==0.109.0
uvicorn==0.27.0
motor==3.3.2
pydantic==2.5.3
python-dotenv==1.0.0
httpx==0.26.0
```

### Frontend Package.json (Key Dependencies)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.1",
    "recharts": "^2.10.3",
    "lucide-react": "^0.303.0",
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-slider": "^1.1.2",
    "@radix-ui/react-checkbox": "^1.0.4",
    "sonner": "^1.3.1",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  }
}
```

### Environment Variables

**Backend `.env`:**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=wetradedaily
```

**Frontend `.env`:**
```
REACT_APP_BACKEND_URL=https://trade-daily-report.preview.emergentagent.com
```

---

## Testing

### Test Credentials
- **Demo Login**: Click "Try Demo Instantly" button
- **Performance Lab Connection**: Broker: Exness, Account: 289401, Password: demo123

### API Endpoints Summary

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/dashboard` | GET | Get all dashboard data |
| `/api/v1/dashboard/market-tickers` | GET | Get price tickers |
| `/api/v1/dashboard/quick-stats` | GET | Get quick stats |
| `/api/v1/dashboard/recent-activity` | GET | Get activity feed |
| `/api/v1/performance-lab/connect` | POST | Connect MT5 account |
| `/api/v1/performance-lab/overview` | GET | Get metrics & equity curve |
| `/api/v1/performance-lab/risk` | GET | Get risk analysis |
| `/api/v1/performance-lab/trades` | GET | Get trade list |
| `/api/v1/performance-lab/journal` | POST | Save journal entry |
| `/api/v1/performance-lab/insights` | GET | Get AI insights |

---

## Notes

1. **All data is MOCKED** - Real MT5 integration requires MetaApi credentials
2. **Demo Auth System** - No real authentication implemented yet
3. **Mobile-first design** - All components are responsive
4. **Dark theme** - Uses CSS variables for theming

---

*Generated for WeTradeDaily v5.0.0 - February 2026*
