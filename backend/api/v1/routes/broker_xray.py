"""
Broker X-Ray API Routes
Endpoints for broker information, MT5 connections, and community features
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timezone
import logging

from api.v1.models.broker import (
    BrokerResponse, BrokerListResponse, RegulationTier,
    MT5ConnectionRequest, MT5ConnectionResponse, MT5AccountInfo,
    TradingStats, UserBrokerConnection, TradeHistory,
    CommunityPost, CommunityFeedResponse
)

logger = logging.getLogger(__name__)

broker_xray_router = APIRouter(prefix="/broker-xray", tags=["Broker X-Ray"])


# ─── Mock Data: Comprehensive Broker Database ─────────────────────────────────
BROKERS_DB = [
    {
        "id": "ic-markets",
        "name": "IC Markets",
        "logo_url": "/brokers/ic-markets.png",
        "regulation": "ASIC / CySEC / FSA",
        "regulation_tier": 1,
        "rating": 4.8,
        "min_deposit": 200,
        "spread_from": 0.0,
        "commission": 3.5,
        "leverage": "1:500",
        "years_operating": 15,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["ICMarkets-MT5", "ICMarkets-MT5-Demo"],
        "mt4_servers": ["ICMarkets-Live01", "ICMarkets-Demo01"],
        "supported_platforms": ["MT5", "MT4", "cTrader"],
        "best_for": "Scalpers & Day Traders",
        "tags": ["Forex", "Crypto", "Low Spread", "Scalping", "ECN"],
        "execution_speed": "Ultra Fast",
        "swap_long": -3.2,
        "swap_short": -1.1,
        "worst_spread": 1.8,
        "nfp_spread": 3.1,
        "stability_score": 92,
        "margin_percentage": 0.2,
        "trust_score": 95,
        "cost_score": 88,
        "overall_score": 4.8
    },
    {
        "id": "pepperstone",
        "name": "Pepperstone",
        "logo_url": "/brokers/pepperstone.png",
        "regulation": "FCA / ASIC / CySEC",
        "regulation_tier": 1,
        "rating": 4.7,
        "min_deposit": 200,
        "spread_from": 0.1,
        "commission": 3.5,
        "leverage": "1:500",
        "years_operating": 13,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["Pepperstone-MT5-Live01", "Pepperstone-MT5-Demo"],
        "mt4_servers": ["Pepperstone-Edge-Live01", "Pepperstone-Demo"],
        "supported_platforms": ["MT5", "MT4", "cTrader", "TradingView"],
        "best_for": "All-round Trading",
        "tags": ["Forex", "Crypto", "Indices", "Low Spread", "TradingView"],
        "execution_speed": "Fast",
        "swap_long": -2.8,
        "swap_short": -1.5,
        "worst_spread": 2.1,
        "nfp_spread": 3.5,
        "stability_score": 89,
        "margin_percentage": 0.2,
        "trust_score": 93,
        "cost_score": 85,
        "overall_score": 4.7
    },
    {
        "id": "exness",
        "name": "Exness",
        "logo_url": "/brokers/exness.png",
        "regulation": "FCA / CySEC / FSA",
        "regulation_tier": 1,
        "rating": 4.6,
        "min_deposit": 1,
        "spread_from": 0.0,
        "commission": 0,
        "leverage": "1:2000",
        "years_operating": 16,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["Exness-MT5Real", "Exness-MT5Trial"],
        "mt4_servers": ["Exness-Real", "Exness-Trial"],
        "supported_platforms": ["MT5", "MT4", "Exness Terminal"],
        "best_for": "High Leverage Trading",
        "tags": ["Forex", "Crypto", "High Leverage", "Zero Commission", "Instant Withdrawal"],
        "execution_speed": "Fast",
        "swap_long": -4.1,
        "swap_short": -0.8,
        "worst_spread": 3.2,
        "nfp_spread": 5.8,
        "stability_score": 78,
        "margin_percentage": 0.05,
        "trust_score": 88,
        "cost_score": 92,
        "overall_score": 4.6
    },
    {
        "id": "xm",
        "name": "XM",
        "logo_url": "/brokers/xm.png",
        "regulation": "CySEC / ASIC / DFSA",
        "regulation_tier": 1,
        "rating": 4.5,
        "min_deposit": 5,
        "spread_from": 0.6,
        "commission": 0,
        "leverage": "1:888",
        "years_operating": 14,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["XMGlobal-MT5", "XMGlobal-MT5-Demo"],
        "mt4_servers": ["XMGlobal-Real", "XMGlobal-Demo"],
        "supported_platforms": ["MT5", "MT4", "XM App"],
        "best_for": "Beginners",
        "tags": ["Forex", "Beginner Friendly", "Education", "Bonuses", "Low Deposit"],
        "execution_speed": "Medium",
        "swap_long": -5.2,
        "swap_short": -2.1,
        "worst_spread": 4.5,
        "nfp_spread": 6.2,
        "stability_score": 72,
        "margin_percentage": 0.11,
        "trust_score": 85,
        "cost_score": 75,
        "overall_score": 4.5
    },
    {
        "id": "fxtm",
        "name": "FXTM (ForexTime)",
        "logo_url": "/brokers/fxtm.png",
        "regulation": "FCA / CySEC / FSCA",
        "regulation_tier": 1,
        "rating": 4.4,
        "min_deposit": 10,
        "spread_from": 0.0,
        "commission": 4,
        "leverage": "1:1000",
        "years_operating": 12,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["FXTM-MT5-Live", "FXTM-MT5-Demo"],
        "mt4_servers": ["FXTM-ECN-Live", "FXTM-Demo"],
        "supported_platforms": ["MT5", "MT4", "FXTM Trader"],
        "best_for": "Swing Traders",
        "tags": ["Forex", "Swing Trading", "Copy Trading", "Education"],
        "execution_speed": "Fast",
        "swap_long": -3.9,
        "swap_short": -1.7,
        "worst_spread": 3.8,
        "nfp_spread": 5.0,
        "stability_score": 80,
        "margin_percentage": 0.1,
        "trust_score": 86,
        "cost_score": 82,
        "overall_score": 4.4
    },
    {
        "id": "zerodha",
        "name": "Zerodha",
        "logo_url": "/brokers/zerodha.png",
        "regulation": "SEBI",
        "regulation_tier": 1,
        "rating": 4.7,
        "min_deposit": 0,
        "spread_from": 0,
        "commission": 20,
        "leverage": "1:5",
        "years_operating": 14,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [],
        "mt4_servers": [],
        "supported_platforms": ["Kite", "Console", "Coin"],
        "best_for": "Indian Markets",
        "tags": ["Indian Markets", "Stocks", "Options", "Futures", "Low Brokerage"],
        "execution_speed": "Fast",
        "swap_long": 0,
        "swap_short": 0,
        "worst_spread": 0,
        "nfp_spread": 0,
        "stability_score": 95,
        "margin_percentage": 20,
        "trust_score": 98,
        "cost_score": 90,
        "overall_score": 4.7
    },
    {
        "id": "angel-one",
        "name": "Angel One",
        "logo_url": "/brokers/angel-one.png",
        "regulation": "SEBI",
        "regulation_tier": 1,
        "rating": 4.5,
        "min_deposit": 0,
        "spread_from": 0,
        "commission": 20,
        "leverage": "1:5",
        "years_operating": 26,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [],
        "mt4_servers": [],
        "supported_platforms": ["Angel One App", "SmartAPI"],
        "best_for": "Indian Markets",
        "tags": ["Indian Markets", "Stocks", "Options", "API Trading"],
        "execution_speed": "Fast",
        "swap_long": 0,
        "swap_short": 0,
        "worst_spread": 0,
        "nfp_spread": 0,
        "stability_score": 88,
        "margin_percentage": 20,
        "trust_score": 92,
        "cost_score": 88,
        "overall_score": 4.5
    },
    {
        "id": "oanda",
        "name": "OANDA",
        "logo_url": "/brokers/oanda.png",
        "regulation": "FCA / CFTC / ASIC / MAS",
        "regulation_tier": 1,
        "rating": 4.6,
        "min_deposit": 0,
        "spread_from": 0.6,
        "commission": 0,
        "leverage": "1:50",
        "years_operating": 28,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["OANDA-Live-1", "OANDA-Demo"],
        "mt4_servers": ["OANDA-v20-Live", "OANDA-Demo"],
        "supported_platforms": ["MT5", "MT4", "OANDA Trade", "TradingView"],
        "best_for": "US Traders",
        "tags": ["Forex", "US Regulated", "API Trading", "TradingView"],
        "execution_speed": "Fast",
        "swap_long": -2.5,
        "swap_short": -1.8,
        "worst_spread": 2.8,
        "nfp_spread": 4.0,
        "stability_score": 91,
        "margin_percentage": 2,
        "trust_score": 96,
        "cost_score": 78,
        "overall_score": 4.6
    },
    {
        "id": "fxpro",
        "name": "FxPro",
        "logo_url": "/brokers/fxpro.png",
        "regulation": "FCA / CySEC / FSCA",
        "regulation_tier": 1,
        "rating": 4.4,
        "min_deposit": 100,
        "spread_from": 0.0,
        "commission": 3.5,
        "leverage": "1:500",
        "years_operating": 18,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["FxPro-MT5", "FxPro-MT5-Demo"],
        "mt4_servers": ["FxPro.com-Live", "FxPro.com-Demo"],
        "supported_platforms": ["MT5", "MT4", "cTrader", "FxPro Edge"],
        "best_for": "Professional Traders",
        "tags": ["Forex", "Professional", "Multiple Platforms", "ECN"],
        "execution_speed": "Fast",
        "swap_long": -3.5,
        "swap_short": -1.4,
        "worst_spread": 2.5,
        "nfp_spread": 4.2,
        "stability_score": 85,
        "margin_percentage": 0.2,
        "trust_score": 90,
        "cost_score": 84,
        "overall_score": 4.4
    },
    {
        "id": "avatrade",
        "name": "AvaTrade",
        "logo_url": "/brokers/avatrade.png",
        "regulation": "ASIC / FSA / FSCA / CBI",
        "regulation_tier": 1,
        "rating": 4.3,
        "min_deposit": 100,
        "spread_from": 0.9,
        "commission": 0,
        "leverage": "1:400",
        "years_operating": 18,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["AvaTrade-MT5", "AvaTrade-MT5-Demo"],
        "mt4_servers": ["AvaTrade-Live", "AvaTrade-Demo"],
        "supported_platforms": ["MT5", "MT4", "AvaTradeGO", "WebTrader"],
        "best_for": "Crypto & CFD Trading",
        "tags": ["Forex", "Crypto", "CFDs", "Education", "Copy Trading"],
        "execution_speed": "Medium",
        "swap_long": -4.2,
        "swap_short": -1.9,
        "worst_spread": 3.5,
        "nfp_spread": 5.5,
        "stability_score": 76,
        "margin_percentage": 0.25,
        "trust_score": 87,
        "cost_score": 76,
        "overall_score": 4.3
    },
    {
        "id": "hotforex",
        "name": "HFM (HotForex)",
        "logo_url": "/brokers/hfm.png",
        "regulation": "FCA / CySEC / DFSA / FSA",
        "regulation_tier": 1,
        "rating": 4.3,
        "min_deposit": 5,
        "spread_from": 0.0,
        "commission": 3,
        "leverage": "1:1000",
        "years_operating": 14,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": ["HFMarkets-MT5-Live", "HFMarkets-MT5-Demo"],
        "mt4_servers": ["HFMarkets-Live", "HFMarkets-Demo"],
        "supported_platforms": ["MT5", "MT4", "HFM App"],
        "best_for": "Copy Trading",
        "tags": ["Forex", "Copy Trading", "High Leverage", "Low Deposit"],
        "execution_speed": "Fast",
        "swap_long": -3.8,
        "swap_short": -1.6,
        "worst_spread": 3.0,
        "nfp_spread": 4.8,
        "stability_score": 79,
        "margin_percentage": 0.1,
        "trust_score": 84,
        "cost_score": 86,
        "overall_score": 4.3
    },
    {
        "id": "ig-markets",
        "name": "IG Markets",
        "logo_url": "/brokers/ig.png",
        "regulation": "FCA / ASIC / NFA / MAS",
        "regulation_tier": 1,
        "rating": 4.7,
        "min_deposit": 250,
        "spread_from": 0.6,
        "commission": 0,
        "leverage": "1:200",
        "years_operating": 50,
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [],
        "mt4_servers": ["IG-Live", "IG-Demo"],
        "supported_platforms": ["MT4", "IG Platform", "ProRealTime"],
        "best_for": "Experienced Traders",
        "tags": ["Forex", "Stocks", "Professional", "Research", "Options"],
        "execution_speed": "Fast",
        "swap_long": -2.1,
        "swap_short": -1.2,
        "worst_spread": 2.0,
        "nfp_spread": 3.2,
        "stability_score": 94,
        "margin_percentage": 0.5,
        "trust_score": 98,
        "cost_score": 80,
        "overall_score": 4.7
    }
]

# Mock community posts
COMMUNITY_POSTS = [
    {
        "id": "post-1",
        "author": "WeTradeDaily",
        "avatar": "WD",
        "title": "BTC Long Setup - Liquidity Sweep Complete",
        "description": "Liquidity swept at 98.5K, now looking for OB rejection entry at 99.2K. Targeting 102K with stops below sweep.",
        "symbol": "BTCUSD",
        "direction": "LONG",
        "likes": 156,
        "upvotes": 34,
        "created_at": datetime.now(timezone.utc),
        "is_official": True,
        "is_pinned": True
    },
    {
        "id": "post-2",
        "author": "SMC_Trader",
        "avatar": "ST",
        "title": "EURUSD FVG Fill Analysis",
        "description": "H4 FVG at 1.0842 filled perfectly. Entered long, targeting 1.0890. Risk:Reward 1:3",
        "symbol": "EURUSD",
        "direction": "LONG",
        "likes": 89,
        "upvotes": 18,
        "created_at": datetime.now(timezone.utc),
        "is_official": False,
        "is_pinned": False
    },
    {
        "id": "post-3",
        "author": "NiftyPro",
        "avatar": "NP",
        "title": "BankNifty CE Scalp - Expiry Day Play",
        "description": "Support retest at 51200, buying CE for quick scalp. Target 150 points.",
        "symbol": "BANKNIFTY",
        "direction": "LONG",
        "likes": 234,
        "upvotes": 52,
        "created_at": datetime.now(timezone.utc),
        "is_official": False,
        "is_pinned": False
    },
    {
        "id": "post-4",
        "author": "GoldTrader",
        "avatar": "GT",
        "title": "XAUUSD Supply Zone Short",
        "description": "H4 supply zone rejection + bearish divergence. Shorting from 2645, TP at 2620.",
        "symbol": "XAUUSD",
        "direction": "SHORT",
        "likes": 112,
        "upvotes": 27,
        "created_at": datetime.now(timezone.utc),
        "is_official": False,
        "is_pinned": False
    }
]


# ─── Suggested Brokers Endpoints ──────────────────────────────────────────────

@broker_xray_router.get("/suggested", response_model=BrokerListResponse)
async def get_suggested_brokers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    filter_tags: Optional[str] = Query(None, description="Comma-separated tags to filter"),
    search: Optional[str] = Query(None, description="Search broker by name"),
    sort_by: Optional[str] = Query("overall_score", description="Sort field"),
    sort_order: Optional[str] = Query("desc", description="asc or desc")
):
    """Get list of suggested brokers with filtering and sorting"""
    brokers = BROKERS_DB.copy()
    
    # Filter by tags
    if filter_tags:
        tags = [t.strip().lower() for t in filter_tags.split(",")]
        brokers = [
            b for b in brokers 
            if any(tag in [t.lower() for t in b.get("tags", [])] for tag in tags)
        ]
    
    # Search by name
    if search:
        search_lower = search.lower()
        brokers = [b for b in brokers if search_lower in b["name"].lower()]
    
    # Sort
    reverse = sort_order == "desc"
    if sort_by in ["rating", "trust_score", "cost_score", "overall_score", "years_operating"]:
        brokers = sorted(brokers, key=lambda x: x.get(sort_by, 0), reverse=reverse)
    
    # Paginate
    total = len(brokers)
    start = (page - 1) * page_size
    end = start + page_size
    paginated = brokers[start:end]
    
    return BrokerListResponse(
        brokers=[BrokerResponse(**b) for b in paginated],
        total=total,
        page=page,
        page_size=page_size
    )


@broker_xray_router.get("/broker/{broker_id}", response_model=BrokerResponse)
async def get_broker_details(broker_id: str):
    """Get detailed information about a specific broker"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    return BrokerResponse(**broker)


@broker_xray_router.get("/servers/{broker_id}")
async def get_broker_servers(broker_id: str):
    """Get MT5/MT4 server list for a broker"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    
    return {
        "broker_id": broker_id,
        "broker_name": broker["name"],
        "mt5_servers": broker.get("mt5_servers", []),
        "mt4_servers": broker.get("mt4_servers", []),
        "supported_platforms": broker.get("supported_platforms", [])
    }


# ─── MT5 Connection Endpoints ─────────────────────────────────────────────────

@broker_xray_router.post("/connect", response_model=MT5ConnectionResponse)
async def connect_mt5_account(request: MT5ConnectionRequest):
    """
    Connect MT5 account to WeTradeDaily.
    
    NOTE: This is a DEMO endpoint. In production, this would:
    1. Use MetaApi or similar service to connect to MT5
    2. Validate credentials with the broker's server
    3. Store connection securely in database
    
    For real implementation, you would need:
    - MetaApi account (metaapi.cloud) 
    - User's MT5 investor (read-only) password
    - Proper error handling for connection failures
    """
    logger.info(f"MT5 connection attempt: {request.broker_name} / {request.server}")
    
    # Validate broker exists
    broker = next((b for b in BROKERS_DB if b["name"].lower() == request.broker_name.lower()), None)
    if not broker:
        return MT5ConnectionResponse(
            success=False,
            message=f"Broker '{request.broker_name}' not found in our database. Please select from the list."
        )
    
    # Check if broker supports MT5
    if not broker.get("mt5_servers") and not broker.get("mt4_servers"):
        return MT5ConnectionResponse(
            success=False,
            message=f"{request.broker_name} doesn't support MT5/MT4. Please use their native platform."
        )
    
    # Validate server
    all_servers = broker.get("mt5_servers", []) + broker.get("mt4_servers", [])
    if request.server not in all_servers:
        return MT5ConnectionResponse(
            success=False,
            message=f"Server '{request.server}' not found for {request.broker_name}. Available: {', '.join(all_servers)}"
        )
    
    # DEMO: Simulate successful connection
    # In production, this would actually connect via MetaApi
    mock_account_info = {
        "login": request.account_id,
        "name": "Demo Trader",
        "server": request.server,
        "currency": "USD",
        "balance": 10000.00,
        "equity": 10250.50,
        "margin": 1200.00,
        "free_margin": 9050.50,
        "leverage": broker.get("leverage", "1:100"),
        "profit": 250.50
    }
    
    return MT5ConnectionResponse(
        success=True,
        message="Successfully connected to MT5 account (DEMO MODE)",
        connection_id=f"conn_{request.account_id}_{datetime.now(timezone.utc).timestamp():.0f}",
        account_info=mock_account_info
    )


@broker_xray_router.get("/account/{connection_id}/stats", response_model=TradingStats)
async def get_account_stats(connection_id: str):
    """
    Get trading statistics for connected account.
    
    DEMO: Returns mock statistics. In production, this would:
    1. Fetch trade history from MetaApi
    2. Calculate real statistics
    """
    # Return mock statistics
    return TradingStats(
        total_trades=120,
        winning_trades=68,
        losing_trades=52,
        win_rate=56.7,
        net_profit=4250.00,
        gross_profit=12500.00,
        gross_loss=8250.00,
        total_commission=420.00,
        total_swap=180.50,
        largest_win=850.00,
        largest_loss=420.00,
        avg_win=183.82,
        avg_loss=158.65,
        max_win_streak=7,
        max_loss_streak=4,
        avg_holding_time_minutes=45,
        most_traded_symbol="EURUSD",
        most_traded_count=48
    )


@broker_xray_router.get("/account/{connection_id}/history")
async def get_trade_history(
    connection_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100)
):
    """
    Get trade history for connected account.
    
    DEMO: Returns mock trade history.
    """
    # Generate mock trades
    import random
    symbols = ["EURUSD", "GBPUSD", "XAUUSD", "BTCUSD", "USDJPY"]
    trades = []
    
    for i in range(page_size):
        is_win = random.random() > 0.45
        profit = random.uniform(50, 400) if is_win else -random.uniform(30, 300)
        trades.append({
            "ticket": f"{1000000 + i}",
            "symbol": random.choice(symbols),
            "type": random.choice(["BUY", "SELL"]),
            "volume": round(random.uniform(0.1, 1.0), 2),
            "open_time": datetime.now(timezone.utc).isoformat(),
            "close_time": datetime.now(timezone.utc).isoformat(),
            "open_price": round(random.uniform(1.0, 2000), 5),
            "close_price": round(random.uniform(1.0, 2000), 5),
            "profit": round(profit, 2),
            "commission": round(random.uniform(2, 8), 2),
            "swap": round(random.uniform(-5, 0), 2) if random.random() > 0.7 else 0
        })
    
    return {
        "connection_id": connection_id,
        "trades": trades,
        "page": page,
        "page_size": page_size,
        "total": 500  # Mock total
    }


# ─── Community Endpoints ──────────────────────────────────────────────────────

@broker_xray_router.get("/community/feed", response_model=CommunityFeedResponse)
async def get_community_feed(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50)
):
    """Get community trade ideas and discussions"""
    # Sort by pinned first, then by likes
    sorted_posts = sorted(
        COMMUNITY_POSTS, 
        key=lambda x: (x.get("is_pinned", False), x.get("likes", 0)), 
        reverse=True
    )
    
    start = (page - 1) * page_size
    end = start + page_size
    paginated = sorted_posts[start:end]
    
    return CommunityFeedResponse(
        posts=[CommunityPost(**p) for p in paginated],
        trending_setups=["OB + Liquidity Sweep", "FVG Fill", "Supply/Demand Flip", "BOS Confirmation"],
        trending_brokers=["IC Markets", "Exness", "Zerodha"],
        top_performers=["BTC Long 1:5 RR", "XAUUSD Breakout", "NIFTY CE Scalp"]
    )


@broker_xray_router.post("/community/post/{post_id}/like")
async def like_post(post_id: str):
    """Like a community post"""
    post = next((p for p in COMMUNITY_POSTS if p["id"] == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # In production, would check if user already liked and update database
    return {"success": True, "message": "Post liked", "new_likes": post["likes"] + 1}


@broker_xray_router.post("/community/post/{post_id}/upvote")
async def upvote_post(post_id: str):
    """Upvote a community post"""
    post = next((p for p in COMMUNITY_POSTS if p["id"] == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    return {"success": True, "message": "Post upvoted", "new_upvotes": post["upvotes"] + 1}


# ─── User's Connected Brokers ─────────────────────────────────────────────────

@broker_xray_router.get("/user/connections")
async def get_user_connections(user_id: str = "demo_user"):
    """
    Get user's connected broker accounts.
    
    DEMO: Returns empty list or mock connection.
    """
    # In production, would fetch from database
    return {
        "user_id": user_id,
        "connections": [],
        "message": "Connect your MT5/MT4 account to see your trading data here."
    }


@broker_xray_router.delete("/user/connections/{connection_id}")
async def disconnect_account(connection_id: str):
    """Disconnect a broker account"""
    # In production, would remove from database and revoke MetaApi access
    return {
        "success": True,
        "message": f"Connection {connection_id} has been removed."
    }
