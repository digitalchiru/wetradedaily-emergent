"""
Dashboard Routes
Central hub for WeTradeDaily platform - aggregated data from all verticals
"""

from fastapi import APIRouter
from typing import Optional, List
from datetime import datetime, timedelta
from pydantic import BaseModel
import random

dashboard_router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


# ============== Models ==============
class QuickStat(BaseModel):
    label: str
    value: str
    change: Optional[str] = None
    trend: str = "neutral"  # up, down, neutral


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
    type: str  # trade, journal, strategy, lesson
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


# ============== Mock Data Generators ==============
def get_greeting() -> str:
    hour = datetime.now().hour
    if hour < 12:
        return "Good Morning"
    elif hour < 17:
        return "Good Afternoon"
    else:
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
        QuickStat(
            label="Today's P/L",
            value="+$342.50",
            change="+2.8%",
            trend="up"
        ),
        QuickStat(
            label="Win Rate",
            value="58%",
            change="+3%",
            trend="up"
        ),
        QuickStat(
            label="Open Trades",
            value="3",
            trend="neutral"
        ),
        QuickStat(
            label="Risk Score",
            value="74/100",
            change="Good",
            trend="up"
        ),
    ]


def generate_feature_cards() -> List[FeatureCard]:
    return [
        FeatureCard(
            id="trade-room",
            title="Trade Room",
            description="Charts & SMC Analysis",
            icon="LineChart",
            path="/trade-room",
            color="chart-green",
            stats=[
                QuickStat(label="Active Pairs", value="12"),
                QuickStat(label="Signals Today", value="5"),
            ]
        ),
        FeatureCard(
            id="performance-lab",
            title="Performance Lab",
            description="Journal & Risk Intel",
            icon="FlaskConical",
            path="/performance-lab",
            color="primary",
            stats=[
                QuickStat(label="Trades", value="142"),
                QuickStat(label="Journaled", value="68%"),
            ]
        ),
        FeatureCard(
            id="broker-xray",
            title="Broker X-Ray",
            description="Compare & Connect",
            icon="Search",
            path="/broker-xray",
            color="chart-blue",
            stats=[
                QuickStat(label="Connected", value="1"),
                QuickStat(label="Brokers", value="12"),
            ]
        ),
        FeatureCard(
            id="strategy-vault",
            title="Strategy Vault",
            description="Algo Strategies",
            icon="Layers",
            path="/strategy-wall",
            color="chart-purple",
            stats=[
                QuickStat(label="Strategies", value="5"),
                QuickStat(label="Licensed", value="2"),
            ]
        ),
        FeatureCard(
            id="learning-hub",
            title="Learning Hub",
            description="SMC Education",
            icon="GraduationCap",
            path="/learning-hub",
            color="chart-orange",
            stats=[
                QuickStat(label="Progress", value="45%"),
                QuickStat(label="Videos", value="33"),
            ]
        ),
    ]


def generate_recent_activity() -> List[RecentActivity]:
    activities = [
        RecentActivity(
            id="a1",
            type="trade",
            title="XAUUSD Long Closed",
            description="+$127.50 profit · 1.2R",
            time="2 hours ago",
            icon="TrendingUp",
            color="primary"
        ),
        RecentActivity(
            id="a2",
            type="journal",
            title="Journal Entry Added",
            description="EURUSD trade analyzed",
            time="3 hours ago",
            icon="BookOpen",
            color="chart-blue"
        ),
        RecentActivity(
            id="a3",
            type="lesson",
            title="Lesson Completed",
            description="Order Blocks Explained",
            time="Yesterday",
            icon="GraduationCap",
            color="chart-orange"
        ),
        RecentActivity(
            id="a4",
            type="strategy",
            title="Strategy Access Approved",
            description="Liquidity Breakout Pro",
            time="2 days ago",
            icon="Layers",
            color="chart-purple"
        ),
    ]
    return activities


def generate_performance_snapshot() -> dict:
    return {
        "equity_curve": [
            {"date": "Mon", "value": 10000},
            {"date": "Tue", "value": 10150},
            {"date": "Wed", "value": 10080},
            {"date": "Thu", "value": 10320},
            {"date": "Fri", "value": 10450},
            {"date": "Today", "value": 10342},
        ],
        "weekly_stats": {
            "total_trades": 18,
            "winners": 11,
            "losers": 7,
            "pnl": "+$342.50",
            "best_trade": "+$185.00",
            "worst_trade": "-$67.20",
        }
    }


# ============== API Endpoints ==============
@dashboard_router.get("", response_model=DashboardData)
async def get_dashboard_data():
    """Get all dashboard data in a single request"""
    return DashboardData(
        greeting=get_greeting(),
        account_summary={
            "balance": 10342.50,
            "equity": 10520.00,
            "margin_used": 850.00,
            "free_margin": 9670.00,
            "account_type": "Real",
            "broker": "Exness",
            "account_id": "MT5-289401",
            "is_connected": True,
        },
        quick_stats=generate_quick_stats(),
        feature_cards=generate_feature_cards(),
        market_tickers=generate_market_tickers(),
        recent_activity=generate_recent_activity(),
        performance_snapshot=generate_performance_snapshot()
    )


@dashboard_router.get("/market-tickers")
async def get_market_tickers():
    """Get live market ticker data"""
    return {"tickers": generate_market_tickers()}


@dashboard_router.get("/quick-stats")
async def get_quick_stats():
    """Get quick stats for header"""
    return {"stats": generate_quick_stats()}


@dashboard_router.get("/recent-activity")
async def get_recent_activity():
    """Get recent activity feed"""
    return {"activities": generate_recent_activity()}
