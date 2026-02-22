"""
Real-Time Market Data API Routes
Provides REST endpoints for market data, analysis, and alerts
"""

import json
import logging
import os
import httpx
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorDatabase
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from core.database import get_database
from core.market_data_engine import (
    get_market_data_engine, 
    MarketDataEngine, 
    SMCAnalysisEngine,
    MarketType,
    OHLCV,
    DataProvider
)
from api.v1.routes.auth import require_auth, require_pro, User

logger = logging.getLogger(__name__)

market_router = APIRouter(prefix="/market", tags=["Market Data"])

# Twelve Data API helper
TWELVE_DATA_API_KEY = os.environ.get("TWELVE_DATA_API_KEY", "")
TWELVE_DATA_BASE_URL = "https://api.twelvedata.com"

logger.info(f"Twelve Data API key configured: {'Yes' if TWELVE_DATA_API_KEY else 'No'}")

async def fetch_twelve_data_price(symbol: str) -> dict:
    """Fetch real-time price from Twelve Data"""
    if not TWELVE_DATA_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TWELVE_DATA_BASE_URL}/price",
            params={"symbol": symbol, "apikey": TWELVE_DATA_API_KEY},
            timeout=10.0
        )
        if response.status_code == 200:
            return response.json()
    return None

async def fetch_twelve_data_quote(symbol: str) -> dict:
    """Fetch quote with change data from Twelve Data"""
    if not TWELVE_DATA_API_KEY:
        return None
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{TWELVE_DATA_BASE_URL}/quote",
                params={"symbol": symbol, "apikey": TWELVE_DATA_API_KEY},
                timeout=10.0
            )
            if response.status_code == 200:
                data = response.json()
                # Twelve Data returns 'close' as the current price
                if "close" in data:
                    data["price"] = data["close"]
                return data
        except Exception as e:
            logger.error(f"Twelve Data quote fetch error: {e}")
    return None

async def fetch_twelve_data_candles(symbol: str, interval: str, outputsize: int = 200) -> List[OHLCV]:
    """Fetch historical candles from Twelve Data"""
    if not TWELVE_DATA_API_KEY:
        return []
    
    # Convert interval format
    interval_map = {
        "1m": "1min", "5m": "5min", "15m": "15min", "30m": "30min",
        "1h": "1h", "4h": "4h", "1d": "1day", "1w": "1week"
    }
    td_interval = interval_map.get(interval, "1h")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{TWELVE_DATA_BASE_URL}/time_series",
            params={
                "symbol": symbol,
                "interval": td_interval,
                "outputsize": outputsize,
                "apikey": TWELVE_DATA_API_KEY
            },
            timeout=15.0
        )
        
        if response.status_code == 200:
            data = response.json()
            if "values" in data:
                candles = []
                for v in reversed(data["values"]):  # Reverse to chronological order
                    try:
                        dt = datetime.strptime(v["datetime"], "%Y-%m-%d %H:%M:%S")
                        candles.append(OHLCV(
                            symbol=symbol.upper(),
                            timestamp=int(dt.timestamp()),
                            open=float(v["open"]),
                            high=float(v["high"]),
                            low=float(v["low"]),
                            close=float(v["close"]),
                            volume=float(v.get("volume", 0)),
                            interval=interval,
                            provider=DataProvider.TWELVE_DATA.value,
                            market_type=MarketType.FOREX.value if "/" in symbol else MarketType.STOCK.value,
                            is_closed=True
                        ))
                    except Exception as e:
                        logger.error(f"Error parsing candle: {e}")
                return candles
    return []

# ─── Models ────────────────────────────────────────────────────────────────────

class PriceAlert(BaseModel):
    symbol: str
    target_price: float
    condition: str  # "above", "below", "equal"
    enabled: bool = True

class SymbolInfo(BaseModel):
    symbol: str
    name: str
    market_type: str
    provider: str
    price: Optional[float] = None
    change_24h: Optional[float] = None
    change_percent: Optional[float] = None
    volume_24h: Optional[float] = None
    high_24h: Optional[float] = None
    low_24h: Optional[float] = None

class CandleData(BaseModel):
    symbol: str
    interval: str
    timestamp: int
    open: float
    high: float
    low: float
    close: float
    volume: float

class MarketAnalysis(BaseModel):
    symbol: str
    interval: str
    trend: str
    structure: dict
    fair_value_gaps: List[dict]
    liquidity_zones: List[dict]
    premium_discount: dict
    signals: List[dict]

# ─── Supported Symbols ─────────────────────────────────────────────────────────

CRYPTO_SYMBOLS = [
    {"symbol": "BTCUSDT", "name": "Bitcoin", "provider": "binance"},
    {"symbol": "ETHUSDT", "name": "Ethereum", "provider": "binance"},
    {"symbol": "BNBUSDT", "name": "BNB", "provider": "binance"},
    {"symbol": "SOLUSDT", "name": "Solana", "provider": "binance"},
    {"symbol": "XRPUSDT", "name": "XRP", "provider": "binance"},
    {"symbol": "DOGEUSDT", "name": "Dogecoin", "provider": "binance"},
    {"symbol": "ADAUSDT", "name": "Cardano", "provider": "binance"},
    {"symbol": "AVAXUSDT", "name": "Avalanche", "provider": "binance"},
    {"symbol": "DOTUSDT", "name": "Polkadot", "provider": "binance"},
    {"symbol": "MATICUSDT", "name": "Polygon", "provider": "binance"},
]

FOREX_SYMBOLS = [
    {"symbol": "EUR/USD", "name": "Euro / US Dollar", "provider": "twelvedata"},
    {"symbol": "GBP/USD", "name": "British Pound / US Dollar", "provider": "twelvedata"},
    {"symbol": "USD/JPY", "name": "US Dollar / Japanese Yen", "provider": "twelvedata"},
    {"symbol": "AUD/USD", "name": "Australian Dollar / US Dollar", "provider": "twelvedata"},
    {"symbol": "USD/CAD", "name": "US Dollar / Canadian Dollar", "provider": "twelvedata"},
    {"symbol": "XAU/USD", "name": "Gold / US Dollar", "provider": "twelvedata"},
]

# ─── Endpoints ─────────────────────────────────────────────────────────────────

@market_router.get("/symbols")
async def get_available_symbols(
    market_type: Optional[str] = Query(None, description="Filter by market type: crypto, forex, all")
):
    """Get list of available trading symbols"""
    symbols = []
    
    if market_type in [None, "all", "crypto"]:
        for s in CRYPTO_SYMBOLS:
            symbols.append({
                **s,
                "market_type": "crypto"
            })
    
    if market_type in [None, "all", "forex"]:
        for s in FOREX_SYMBOLS:
            symbols.append({
                **s,
                "market_type": "forex"
            })
    
    return {"symbols": symbols, "total": len(symbols)}

@market_router.get("/price/{symbol}")
async def get_current_price(symbol: str):
    """Get current price for a symbol"""
    engine = await get_market_data_engine()
    symbol_upper = symbol.upper()
    
    # Try Redis cache first
    if engine.redis:
        cached = await engine.redis.get(f"tick:{symbol_upper}")
        if cached:
            tick_data = json.loads(cached)
            return {
                "symbol": symbol_upper,
                "price": tick_data.get("price"),
                "change_24h": tick_data.get("change_24h"),
                "change_percent": tick_data.get("change_percent_24h"),
                "volume": tick_data.get("volume"),
                "timestamp": tick_data.get("timestamp"),
                "source": "cache"
            }
    
    # Crypto: Try Binance
    if engine.binance and (symbol_upper.endswith("USDT") or symbol_upper.endswith("BTC")):
        try:
            ticker = await engine.binance.client.get_symbol_ticker(symbol=symbol_upper)
            return {
                "symbol": symbol_upper,
                "price": float(ticker.get("price", 0)),
                "timestamp": int(datetime.now(timezone.utc).timestamp()),
                "source": "binance"
            }
        except Exception as e:
            logger.warning(f"Binance price fetch failed: {e}")
    
    # Forex/Stocks: Try Twelve Data
    # Convert EURUSD to EUR/USD format for Twelve Data
    td_symbol = symbol
    if len(symbol_upper) == 6 and symbol_upper.isalpha():
        td_symbol = f"{symbol_upper[:3]}/{symbol_upper[3:]}"
    
    forex_symbols = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "XAU/USD"]
    stock_symbols = ["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN", "META", "NVDA", "SPY"]
    
    if td_symbol.upper() in forex_symbols or "/" in td_symbol or symbol_upper in stock_symbols:
        quote = await fetch_twelve_data_quote(td_symbol)
        if quote and "price" in quote:
            # Cache the result
            if engine.redis:
                await engine.redis.setex(
                    f"tick:{symbol_upper}",
                    60,  # 1 min cache
                    json.dumps({
                        "price": float(quote["price"]),
                        "change_24h": float(quote.get("change", 0)),
                        "change_percent_24h": float(quote.get("percent_change", 0)),
                        "timestamp": int(datetime.now(timezone.utc).timestamp())
                    })
                )
            return {
                "symbol": symbol_upper,
                "price": float(quote["price"]),
                "change_24h": float(quote.get("change", 0)),
                "change_percent": float(quote.get("percent_change", 0)),
                "high": float(quote.get("high", 0)),
                "low": float(quote.get("low", 0)),
                "timestamp": int(datetime.now(timezone.utc).timestamp()),
                "source": "twelvedata"
            }
    
    raise HTTPException(status_code=404, detail=f"Price not found for {symbol}")

@market_router.get("/candles/{symbol}")
async def get_candles(
    symbol: str,
    interval: str = Query("1h", description="Candle interval: 1m, 5m, 15m, 1h, 4h, 1d"),
    limit: int = Query(200, ge=1, le=1000)
):
    """Get historical candlestick data"""
    engine = await get_market_data_engine()
    symbol_upper = symbol.upper()
    
    # Crypto: Try Binance
    if engine.binance and (symbol_upper.endswith("USDT") or symbol_upper.endswith("BTC")):
        try:
            candles = await engine.binance.get_historical_klines(symbol_upper, interval, limit)
            return {
                "symbol": symbol_upper,
                "interval": interval,
                "candles": [c.to_dict() for c in candles],
                "count": len(candles),
                "source": "binance"
            }
        except Exception as e:
            logger.warning(f"Binance candles failed: {e}")
    
    # Convert EURUSD to EUR/USD format for Twelve Data
    td_symbol = symbol
    if len(symbol_upper) == 6 and symbol_upper.isalpha():
        td_symbol = f"{symbol_upper[:3]}/{symbol_upper[3:]}"
    
    # Forex/Stocks: Try Twelve Data
    candles = await fetch_twelve_data_candles(td_symbol, interval, limit)
    if candles:
        return {
            "symbol": symbol_upper,
            "interval": interval,
            "candles": [c.to_dict() for c in candles],
            "count": len(candles),
            "source": "twelvedata"
        }
    
    raise HTTPException(status_code=400, detail="Symbol not supported or data unavailable")

@market_router.get("/analysis/{symbol}")
async def get_market_analysis(
    symbol: str,
    interval: str = Query("1h", description="Analysis interval"),
    user: User = Depends(require_auth)
):
    """Get SMC market analysis for a symbol (requires authentication)"""
    engine = await get_market_data_engine()
    symbol_upper = symbol.upper()
    
    # Try cache first
    if engine.redis:
        cached = await engine.redis.get(f"analysis:{symbol_upper}:{interval}")
        if cached:
            return {
                "symbol": symbol_upper,
                "interval": interval,
                "analysis": json.loads(cached),
                "source": "cached"
            }
    
    candles = []
    
    # Crypto: Try Binance
    if engine.binance and (symbol_upper.endswith("USDT") or symbol_upper.endswith("BTC")):
        try:
            candles = await engine.binance.get_historical_klines(symbol_upper, interval, 200)
        except Exception as e:
            logger.warning(f"Binance analysis data failed: {e}")
    
    # Forex/Stocks: Try Twelve Data
    if not candles and ("/" in symbol or not (symbol_upper.endswith("USDT") or symbol_upper.endswith("BTC"))):
        candles = await fetch_twelve_data_candles(symbol, interval, 200)
    
    if len(candles) < 20:
        raise HTTPException(status_code=400, detail="Insufficient data for analysis")
    
    # Run SMC analysis
    structure = SMCAnalysisEngine.detect_market_structure(candles)
    swings = SMCAnalysisEngine.detect_swing_points(candles)
    fvgs = SMCAnalysisEngine.detect_fair_value_gaps(candles)
    liquidity = SMCAnalysisEngine.detect_liquidity_zones(candles, swings)
    
    analysis = {
        "trend": structure.trend,
        "structure": {
            "last_hh": structure.last_hh,
            "last_hl": structure.last_hl,
            "last_lh": structure.last_lh,
            "last_ll": structure.last_ll,
            "bos_detected": structure.bos_detected,
            "choch_detected": structure.choch_detected
        },
        "premium_discount": {
            "premium_zone": structure.premium_zone,
            "discount_zone": structure.discount_zone
        },
        "fair_value_gaps": fvgs,
        "liquidity_zones": liquidity,
        "swing_points": swings,
        "generated_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Cache the analysis
    if engine.redis:
        await engine.redis.setex(
            f"analysis:{symbol_upper}:{interval}",
            60,  # 1 minute cache
            json.dumps(analysis)
        )
    
    return {
        "symbol": symbol_upper,
        "interval": interval,
        "analysis": analysis,
        "source": "fresh"
    }

@market_router.get("/ticker")
async def get_market_ticker():
    """Get live ticker for all major symbols (public endpoint)"""
    engine = await get_market_data_engine()
    tickers = []
    
    # Fetch from Binance (crypto)
    if engine.binance and engine.binance.client:
        try:
            all_tickers = await engine.binance.client.get_all_tickers()
            supported = {s["symbol"] for s in CRYPTO_SYMBOLS}
            
            for ticker in all_tickers:
                if ticker["symbol"] in supported:
                    try:
                        stats = await engine.binance.client.get_ticker(symbol=ticker["symbol"])
                        tickers.append({
                            "symbol": ticker["symbol"],
                            "price": float(ticker["price"]),
                            "change_24h": float(stats.get("priceChange", 0)),
                            "change_percent": float(stats.get("priceChangePercent", 0)),
                            "high_24h": float(stats.get("highPrice", 0)),
                            "low_24h": float(stats.get("lowPrice", 0)),
                            "volume_24h": float(stats.get("volume", 0)),
                            "market_type": "crypto"
                        })
                    except:
                        tickers.append({
                            "symbol": ticker["symbol"],
                            "price": float(ticker["price"]),
                            "market_type": "crypto"
                        })
        except Exception as e:
            logger.warning(f"Binance tickers failed: {e}")
    
    # Fetch from Twelve Data (forex)
    if TWELVE_DATA_API_KEY:
        for sym_info in FOREX_SYMBOLS:
            try:
                quote = await fetch_twelve_data_quote(sym_info["symbol"])
                if quote and "price" in quote:
                    tickers.append({
                        "symbol": sym_info["symbol"],
                        "name": sym_info["name"],
                        "price": float(quote["price"]),
                        "change_24h": float(quote.get("change", 0)),
                        "change_percent": float(quote.get("percent_change", 0)),
                        "high_24h": float(quote.get("high", 0)),
                        "low_24h": float(quote.get("low", 0)),
                        "market_type": "forex"
                    })
            except Exception as e:
                logger.warning(f"Twelve Data ticker failed for {sym_info['symbol']}: {e}")
    
    return {
        "tickers": tickers,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

# ─── Price Alerts ──────────────────────────────────────────────────────────────

@market_router.post("/alerts")
async def create_price_alert(
    alert: PriceAlert,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new price alert"""
    alert_doc = {
        "alert_id": f"alert_{datetime.now(timezone.utc).timestamp()}",
        "user_id": user.user_id,
        "symbol": alert.symbol.upper(),
        "target_price": alert.target_price,
        "condition": alert.condition,
        "enabled": alert.enabled,
        "triggered": False,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.price_alerts.insert_one(alert_doc)
    del alert_doc["_id"]
    
    return {"success": True, "alert": alert_doc}

@market_router.get("/alerts")
async def get_price_alerts(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get user's price alerts"""
    alerts = await db.price_alerts.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return {"alerts": alerts}

@market_router.delete("/alerts/{alert_id}")
async def delete_price_alert(
    alert_id: str,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a price alert"""
    result = await db.price_alerts.delete_one({
        "alert_id": alert_id,
        "user_id": user.user_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return {"success": True}

@market_router.put("/alerts/{alert_id}")
async def update_price_alert(
    alert_id: str,
    alert: PriceAlert,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update a price alert"""
    result = await db.price_alerts.update_one(
        {"alert_id": alert_id, "user_id": user.user_id},
        {"$set": {
            "target_price": alert.target_price,
            "condition": alert.condition,
            "enabled": alert.enabled,
            "updated_at": datetime.now(timezone.utc)
        }}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return {"success": True}

# ─── Watchlist ─────────────────────────────────────────────────────────────────

@market_router.get("/watchlist")
async def get_watchlist(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get user's watchlist"""
    watchlist = await db.watchlists.find_one(
        {"user_id": user.user_id},
        {"_id": 0}
    )
    
    if not watchlist:
        # Create default watchlist
        watchlist = {
            "user_id": user.user_id,
            "symbols": ["BTCUSDT", "ETHUSDT", "XAUUSD"],
            "created_at": datetime.now(timezone.utc)
        }
        await db.watchlists.insert_one(watchlist)
        if "_id" in watchlist:
            del watchlist["_id"]
    
    # Fetch current prices for watchlist symbols
    engine = await get_market_data_engine()
    symbols_with_prices = []
    
    for symbol in watchlist.get("symbols", []):
        sym_data = {"symbol": symbol}
        
        if engine.redis:
            cached = await engine.redis.get(f"tick:{symbol}")
            if cached:
                tick = json.loads(cached)
                sym_data.update({
                    "price": tick.get("price"),
                    "change_percent": tick.get("change_percent_24h")
                })
        
        symbols_with_prices.append(sym_data)
    
    return {
        "symbols": symbols_with_prices,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }

@market_router.post("/watchlist/add")
async def add_to_watchlist(
    symbol: str,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Add symbol to watchlist"""
    result = await db.watchlists.update_one(
        {"user_id": user.user_id},
        {
            "$addToSet": {"symbols": symbol.upper()},
            "$setOnInsert": {"created_at": datetime.now(timezone.utc)}
        },
        upsert=True
    )
    
    return {"success": True, "symbol": symbol.upper()}

@market_router.delete("/watchlist/{symbol}")
async def remove_from_watchlist(
    symbol: str,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Remove symbol from watchlist"""
    await db.watchlists.update_one(
        {"user_id": user.user_id},
        {"$pull": {"symbols": symbol.upper()}}
    )
    
    return {"success": True}

# ─── Market Status ─────────────────────────────────────────────────────────────

@market_router.get("/status")
async def get_market_status():
    """Get market data engine status"""
    engine = await get_market_data_engine()
    status = await engine.get_status()
    
    return {
        "status": "operational" if status["running"] else "offline",
        "providers": {
            "binance": status["binance_connected"],
            "twelve_data": status["twelve_data_connected"]
        },
        "cache": status["redis_connected"],
        "active_symbols": status["active_symbols"],
        "connected_clients": status["connected_clients"],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
