"""
Trade Room API Routes
Handles OHLC data fetching, SMC analysis, and user watchlists
"""

from fastapi import APIRouter, HTTPException, Request, Query
from typing import List, Optional
import httpx
import asyncio
from datetime import datetime, timedelta
import logging
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from core.database import get_database
from core.security import verify_supabase_token
from api.v1.services.smc_analyzer import analyze_symbol, SMCAnalyzer
import pandas as pd

logger = logging.getLogger(__name__)
trade_room_router = APIRouter(prefix="/trade-room", tags=["Trade Room"])

# Binance API base URLs - try multiple endpoints
BINANCE_APIS = [
    "https://api.binance.us/api/v3",  # Binance US
    "https://api1.binance.com/api/v3",  # Alternative endpoint 1
    "https://api2.binance.com/api/v3",  # Alternative endpoint 2
    "https://api3.binance.com/api/v3",  # Alternative endpoint 3
]

# Supported symbols mapping (our symbol -> Binance symbol)
SYMBOL_MAP = {
    "BTCUSDT": "BTCUSDT",
    "ETHUSDT": "ETHUSDT",
    "SOLUSDT": "SOLUSDT",
    "XRPUSDT": "XRPUSDT",
    "BNBUSDT": "BNBUSDT",
    "DOGEUSDT": "DOGEUSDT",
    "ADAUSDT": "ADAUSDT",
    "AVAXUSDT": "AVAXUSDT",
    "DOTUSDT": "DOTUSDT",
    "LINKUSDT": "LINKUSDT",
    "MATICUSDT": "MATICUSDT",
    "AAVEUSDT": "AAVEUSDT",
}

# Timeframe mapping (our format -> Binance interval)
TIMEFRAME_MAP = {
    "1m": "1m",
    "5m": "5m",
    "15m": "15m",
    "1H": "1h",
    "4H": "4h",
    "1D": "1d",
}


async def get_current_user_optional(request: Request):
    """Get current user if authenticated, None otherwise"""
    auth_header = request.headers.get("authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    
    token = auth_header.replace("Bearer ", "")
    payload = verify_supabase_token(token)
    
    if not payload:
        return None
    
    user_id = payload.get("sub")
    db = get_database()
    user = await db.users.find_one({"user_id": user_id})
    return user


async def fetch_from_binance(endpoint: str, params: dict):
    """Try multiple Binance API endpoints"""
    last_error = None
    
    for api_base in BINANCE_APIS:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(f"{api_base}/{endpoint}", params=params)
                if response.status_code == 200:
                    return response.json()
                elif response.status_code == 451:
                    # Geographically restricted, try next
                    continue
                else:
                    response.raise_for_status()
        except httpx.RequestError as e:
            last_error = e
            continue
    
    # If all APIs fail, generate mock data
    logger.warning(f"All Binance APIs failed, using mock data: {last_error}")
    return None


@trade_room_router.get("/ohlc/{symbol}")
async def get_ohlc_data(
    symbol: str,
    timeframe: str = Query("1H", description="Timeframe: 1m, 5m, 15m, 1H, 4H, 1D"),
    limit: int = Query(200, ge=50, le=500, description="Number of candles")
):
    """
    Fetch OHLC candlestick data from Binance.
    Returns data formatted for TradingView Lightweight Charts.
    """
    symbol = symbol.upper()
    
    if symbol not in SYMBOL_MAP:
        raise HTTPException(
            status_code=400, 
            detail=f"Symbol {symbol} not supported. Available: {list(SYMBOL_MAP.keys())}"
        )
    
    if timeframe not in TIMEFRAME_MAP:
        raise HTTPException(
            status_code=400,
            detail=f"Timeframe {timeframe} not supported. Available: {list(TIMEFRAME_MAP.keys())}"
        )
    
    binance_symbol = SYMBOL_MAP[symbol]
    binance_interval = TIMEFRAME_MAP[timeframe]
    
    # Try to fetch from Binance
    data = await fetch_from_binance(
        "klines",
        {"symbol": binance_symbol, "interval": binance_interval, "limit": limit}
    )
    
    if data:
        # Format real Binance data
        candles = []
        for kline in data:
            candles.append({
                "time": int(kline[0] / 1000),
                "open": float(kline[1]),
                "high": float(kline[2]),
                "low": float(kline[3]),
                "close": float(kline[4]),
                "volume": float(kline[5])
            })
    else:
        # Generate realistic mock data
        candles = generate_mock_ohlc(symbol, timeframe, limit)
    
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "candles": candles,
        "count": len(candles),
        "source": "binance" if data else "mock"
    }


def generate_mock_ohlc(symbol: str, timeframe: str, limit: int) -> List[dict]:
    """Generate realistic mock OHLC data when APIs are unavailable"""
    import random
    import time
    
    # Base prices for different symbols
    base_prices = {
        "BTCUSDT": 67500,
        "ETHUSDT": 2500,
        "SOLUSDT": 145,
        "XRPUSDT": 0.55,
        "BNBUSDT": 580,
        "DOGEUSDT": 0.12,
        "ADAUSDT": 0.45,
        "AVAXUSDT": 35,
        "DOTUSDT": 7.5,
        "LINKUSDT": 14,
        "MATICUSDT": 0.85,
        "AAVEUSDT": 95,
    }
    
    # Timeframe intervals in seconds
    intervals = {
        "1m": 60,
        "5m": 300,
        "15m": 900,
        "1H": 3600,
        "4H": 14400,
        "1D": 86400,
    }
    
    base_price = base_prices.get(symbol, 100)
    interval = intervals.get(timeframe, 3600)
    
    candles = []
    current_time = int(time.time()) - (limit * interval)
    price = base_price
    
    for i in range(limit):
        # Random walk with trend
        trend = random.uniform(-0.002, 0.002)
        volatility = random.uniform(0.001, 0.005)
        
        open_price = price
        change = price * (trend + random.uniform(-volatility, volatility))
        close_price = price + change
        
        high_price = max(open_price, close_price) * (1 + random.uniform(0, volatility))
        low_price = min(open_price, close_price) * (1 - random.uniform(0, volatility))
        
        candles.append({
            "time": current_time,
            "open": round(open_price, 8 if base_price < 1 else 2),
            "high": round(high_price, 8 if base_price < 1 else 2),
            "low": round(low_price, 8 if base_price < 1 else 2),
            "close": round(close_price, 8 if base_price < 1 else 2),
            "volume": round(random.uniform(1000000, 50000000), 2)
        })
        
        current_time += interval
        price = close_price
    
    return candles


@trade_room_router.get("/analysis/{symbol}")
async def get_smc_analysis(
    symbol: str,
    timeframe: str = Query("1H", description="Timeframe for analysis")
):
    """
    Get complete SMC analysis for a symbol.
    Includes: Market Structure, Liquidity Zones, FVG, Order Blocks, Premium/Discount
    """
    symbol = symbol.upper()
    
    # First fetch OHLC data
    try:
        ohlc_response = await get_ohlc_data(symbol, timeframe, limit=200)
        candles = ohlc_response["candles"]
    except HTTPException as e:
        raise e
    except Exception as e:
        logger.error(f"Failed to fetch OHLC for analysis: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch data for analysis")
    
    if len(candles) < 50:
        raise HTTPException(status_code=400, detail="Insufficient data for analysis")
    
    # Convert to format expected by analyzer
    ohlc_data = [
        {
            "timestamp": datetime.fromtimestamp(c["time"]),
            "open": c["open"],
            "high": c["high"],
            "low": c["low"],
            "close": c["close"]
        }
        for c in candles
    ]
    
    # Run SMC analysis
    try:
        analysis = analyze_symbol(ohlc_data, current_price=candles[-1]["close"])
        analysis["symbol"] = symbol
        analysis["timeframe"] = timeframe
        return analysis
    except Exception as e:
        logger.error(f"SMC analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@trade_room_router.get("/structure/{symbol}")
async def get_market_structure(
    symbol: str,
    timeframe: str = Query("1H")
):
    """Get market structure analysis (BOS, CHoCH, bias)"""
    analysis = await get_smc_analysis(symbol, timeframe)
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "market_structure": analysis.get("market_structure"),
        "current_price": analysis.get("current_price")
    }


@trade_room_router.get("/liquidity/{symbol}")
async def get_liquidity_zones(
    symbol: str,
    timeframe: str = Query("1H")
):
    """Get liquidity zones (buy-side, sell-side, EQH, EQL)"""
    analysis = await get_smc_analysis(symbol, timeframe)
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "liquidity_zones": analysis.get("liquidity_zones"),
        "current_price": analysis.get("current_price")
    }


@trade_room_router.get("/fvg/{symbol}")
async def get_fair_value_gaps(
    symbol: str,
    timeframe: str = Query("1H")
):
    """Get Fair Value Gaps (imbalances)"""
    analysis = await get_smc_analysis(symbol, timeframe)
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "fair_value_gaps": analysis.get("fair_value_gaps"),
        "current_price": analysis.get("current_price")
    }


@trade_room_router.get("/orderblocks/{symbol}")
async def get_order_blocks(
    symbol: str,
    timeframe: str = Query("1H")
):
    """Get Order Blocks (institutional zones)"""
    analysis = await get_smc_analysis(symbol, timeframe)
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "order_blocks": analysis.get("order_blocks"),
        "current_price": analysis.get("current_price")
    }


@trade_room_router.get("/premium-discount/{symbol}")
async def get_premium_discount(
    symbol: str,
    timeframe: str = Query("1H")
):
    """Get Premium/Discount zones with OTE levels"""
    analysis = await get_smc_analysis(symbol, timeframe)
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "premium_discount": analysis.get("premium_discount"),
        "current_price": analysis.get("current_price")
    }


# ==================== WATCHLIST ====================

@trade_room_router.get("/watchlist")
async def get_watchlist(request: Request):
    """Get user's watchlist with live prices"""
    user = await get_current_user_optional(request)
    
    # Default watchlist for anonymous or new users
    default_symbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "XRPUSDT", "BNBUSDT", "DOGEUSDT"]
    
    if user:
        db = get_database()
        user_watchlist = await db.user_watchlists.find_one({"user_id": user["user_id"]})
        if user_watchlist:
            symbols = user_watchlist.get("symbols", default_symbols)
        else:
            symbols = default_symbols
    else:
        symbols = default_symbols
    
    # Fetch live prices
    watchlist_data = []
    
    data = await fetch_from_binance("ticker/24hr", {})
    
    if data:
        all_tickers = {t["symbol"]: t for t in data}
        
        for symbol in symbols:
            if symbol in all_tickers:
                ticker = all_tickers[symbol]
                price = float(ticker["lastPrice"])
                change = float(ticker["priceChangePercent"])
                
                if change > 2:
                    trend = "Bullish"
                    trend_score = min(95, 60 + change * 5)
                elif change < -2:
                    trend = "Bearish"
                    trend_score = max(10, 40 - abs(change) * 5)
                else:
                    trend = "Neutral"
                    trend_score = 50
                
                watchlist_data.append({
                    "symbol": symbol,
                    "price": price,
                    "change": round(change, 2),
                    "trend": trend,
                    "trendScore": round(trend_score),
                    "volume": float(ticker["volume"]),
                    "high24h": float(ticker["highPrice"]),
                    "low24h": float(ticker["lowPrice"])
                })
    else:
        # Use mock data
        mock_tickers = {t["symbol"]: t for t in generate_mock_ticker()}
        for symbol in symbols:
            if symbol in mock_tickers:
                t = mock_tickers[symbol]
                change = t["change"]
                
                if change > 2:
                    trend = "Bullish"
                    trend_score = min(95, 60 + change * 5)
                elif change < -2:
                    trend = "Bearish"
                    trend_score = max(10, 40 - abs(change) * 5)
                else:
                    trend = "Neutral"
                    trend_score = 50
                
                watchlist_data.append({
                    "symbol": symbol,
                    "price": t["price"],
                    "change": t["change"],
                    "trend": trend,
                    "trendScore": round(trend_score),
                    "volume": t["volume"],
                    "high24h": t["high"],
                    "low24h": t["low"]
                })
    
    return {"watchlist": watchlist_data}


@trade_room_router.post("/watchlist/add")
async def add_to_watchlist(request: Request, symbol: str):
    """Add symbol to user's watchlist"""
    user = await get_current_user_optional(request)
    
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    symbol = symbol.upper()
    if symbol not in SYMBOL_MAP:
        raise HTTPException(status_code=400, detail=f"Symbol {symbol} not supported")
    
    db = get_database()
    
    await db.user_watchlists.update_one(
        {"user_id": user["user_id"]},
        {"$addToSet": {"symbols": symbol}},
        upsert=True
    )
    
    return {"message": f"{symbol} added to watchlist"}


@trade_room_router.delete("/watchlist/{symbol}")
async def remove_from_watchlist(request: Request, symbol: str):
    """Remove symbol from user's watchlist"""
    user = await get_current_user_optional(request)
    
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    symbol = symbol.upper()
    db = get_database()
    
    await db.user_watchlists.update_one(
        {"user_id": user["user_id"]},
        {"$pull": {"symbols": symbol}}
    )
    
    return {"message": f"{symbol} removed from watchlist"}


# ==================== LIVE TICKER ====================

@trade_room_router.get("/ticker")
async def get_live_ticker():
    """Get live ticker data for all supported symbols"""
    data = await fetch_from_binance("ticker/24hr", {})
    
    if data:
        all_tickers = {t["symbol"]: t for t in data}
        ticker_data = []
        
        for symbol in SYMBOL_MAP.keys():
            if symbol in all_tickers:
                t = all_tickers[symbol]
                ticker_data.append({
                    "symbol": symbol,
                    "price": float(t["lastPrice"]),
                    "change": round(float(t["priceChangePercent"]), 2),
                    "high": float(t["highPrice"]),
                    "low": float(t["lowPrice"]),
                    "volume": float(t["volume"])
                })
    else:
        # Generate mock ticker data
        ticker_data = generate_mock_ticker()
    
    return {
        "tickers": ticker_data,
        "timestamp": datetime.utcnow().isoformat(),
        "source": "binance" if data else "mock"
    }


def generate_mock_ticker() -> List[dict]:
    """Generate mock ticker data"""
    import random
    
    base_prices = {
        "BTCUSDT": 67500,
        "ETHUSDT": 2500,
        "SOLUSDT": 145,
        "XRPUSDT": 0.55,
        "BNBUSDT": 580,
        "DOGEUSDT": 0.12,
        "ADAUSDT": 0.45,
        "AVAXUSDT": 35,
        "DOTUSDT": 7.5,
        "LINKUSDT": 14,
        "MATICUSDT": 0.85,
        "AAVEUSDT": 95,
    }
    
    ticker_data = []
    for symbol, base_price in base_prices.items():
        change = random.uniform(-5, 5)
        price = base_price * (1 + change / 100)
        
        ticker_data.append({
            "symbol": symbol,
            "price": round(price, 8 if base_price < 1 else 2),
            "change": round(change, 2),
            "high": round(price * 1.02, 8 if base_price < 1 else 2),
            "low": round(price * 0.98, 8 if base_price < 1 else 2),
            "volume": round(random.uniform(1000000, 50000000), 2)
        })
    
    return ticker_data
