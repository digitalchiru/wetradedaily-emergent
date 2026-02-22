from fastapi import APIRouter, Request
from datetime import datetime
import random
import logging
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from core.database import get_database
from api.v1.models.market import (
    TickerData, TickerResponse, MarketStructure, LiquidityZone,
    FairValueGap, OrderBlock, PremiumDiscount, KeyLevel, RiskModel, MarketBias
)

logger = logging.getLogger(__name__)
market_router = APIRouter(prefix="/market", tags=["Market Data"])

MOCK_SYMBOLS = {
    "BTCUSD": {"base_price": 67500, "volatility": 0.02},
    "XAUUSD": {"base_price": 2340, "volatility": 0.008},
    "EURUSD": {"base_price": 1.0850, "volatility": 0.003},
    "NIFTY": {"base_price": 23500, "volatility": 0.012},
    "US30": {"base_price": 39800, "volatility": 0.01},
    "GBPUSD": {"base_price": 1.2720, "volatility": 0.004},
    "USDJPY": {"base_price": 157.50, "volatility": 0.005},
}

def generate_mock_price(symbol: str) -> dict:
    """Generate realistic mock price data"""
    config = MOCK_SYMBOLS.get(symbol, {"base_price": 100, "volatility": 0.01})
    base = config["base_price"]
    vol = config["volatility"]
    
    change_percent = random.uniform(-vol * 100, vol * 100)
    price = base * (1 + change_percent / 100)
    change = price - base
    
    return {
        "price": round(price, 4 if price < 10 else 2),
        "change": round(change, 4 if abs(change) < 1 else 2),
        "change_percent": round(change_percent, 2),
        "high_24h": round(price * (1 + vol), 4 if price < 10 else 2),
        "low_24h": round(price * (1 - vol), 4 if price < 10 else 2),
        "volume": random.randint(1000000, 50000000)
    }

@market_router.get("/ticker", response_model=TickerResponse)
async def get_ticker_data():
    """Get live ticker data for all symbols"""
    tickers = []
    for symbol in MOCK_SYMBOLS.keys():
        data = generate_mock_price(symbol)
        tickers.append(TickerData(
            symbol=symbol,
            price=data["price"],
            change=data["change"],
            change_percent=data["change_percent"],
            high_24h=data["high_24h"],
            low_24h=data["low_24h"],
            volume=data["volume"]
        ))
    
    return TickerResponse(tickers=tickers, updated_at=datetime.utcnow())

@market_router.get("/ticker/{symbol}")
async def get_symbol_ticker(symbol: str):
    """Get ticker data for specific symbol"""
    symbol = symbol.upper()
    if symbol not in MOCK_SYMBOLS:
        return {"error": f"Symbol {symbol} not found", "available_symbols": list(MOCK_SYMBOLS.keys())}
    
    data = generate_mock_price(symbol)
    return TickerData(
        symbol=symbol,
        price=data["price"],
        change=data["change"],
        change_percent=data["change_percent"],
        high_24h=data["high_24h"],
        low_24h=data["low_24h"],
        volume=data["volume"]
    )

@market_router.get("/structure/{symbol}")
async def get_market_structure(symbol: str, timeframe: str = "1H"):
    """Get SMC market structure analysis"""
    symbol = symbol.upper()
    data = generate_mock_price(symbol)
    
    bias = random.choice([MarketBias.BULLISH, MarketBias.BEARISH, MarketBias.NEUTRAL])
    trend = "Uptrend" if bias == MarketBias.BULLISH else "Downtrend" if bias == MarketBias.BEARISH else "Ranging"
    
    price = data["price"]
    
    return MarketStructure(
        symbol=symbol,
        timeframe=timeframe,
        bias=bias,
        trend=trend,
        key_levels=[
            KeyLevel(type="Liquidity", price=round(price * 1.02, 2), strength="strong", timeframe=timeframe),
            KeyLevel(type="OrderBlock", price=round(price * 0.98, 2), strength="medium", timeframe=timeframe),
            KeyLevel(type="FVG", price=round(price * 1.015, 2), strength="weak", timeframe=timeframe),
        ],
        risk_model=RiskModel(
            entry_zone=[round(price * 0.995, 2), round(price * 1.005, 2)],
            stop_loss=round(price * 0.98, 2),
            target_1=round(price * 1.03, 2),
            target_2=round(price * 1.05, 2),
            risk_reward_ratio=2.5
        ),
        confidence_score=random.randint(60, 95),
        notes=f"Market showing {trend.lower()} characteristics on {timeframe} timeframe."
    )

@market_router.get("/liquidity/{symbol}")
async def get_liquidity_zones(symbol: str, timeframe: str = "1H"):
    """Get liquidity zones for symbol"""
    symbol = symbol.upper()
    data = generate_mock_price(symbol)
    price = data["price"]
    
    zones = [
        LiquidityZone(
            symbol=symbol,
            timeframe=timeframe,
            type="buy_side",
            price_low=round(price * 1.015, 2),
            price_high=round(price * 1.025, 2),
            strength="strong",
            swept=False
        ),
        LiquidityZone(
            symbol=symbol,
            timeframe=timeframe,
            type="sell_side",
            price_low=round(price * 0.975, 2),
            price_high=round(price * 0.985, 2),
            strength="medium",
            swept=False
        ),
    ]
    
    return {"symbol": symbol, "timeframe": timeframe, "liquidity_zones": [z.dict() for z in zones]}

@market_router.get("/fvg/{symbol}")
async def get_fair_value_gaps(symbol: str, timeframe: str = "1H"):
    """Get Fair Value Gaps for symbol"""
    symbol = symbol.upper()
    data = generate_mock_price(symbol)
    price = data["price"]
    
    fvgs = [
        FairValueGap(
            symbol=symbol,
            timeframe=timeframe,
            type="bullish",
            high=round(price * 1.008, 2),
            low=round(price * 1.003, 2),
            filled_percent=random.randint(0, 50)
        ),
        FairValueGap(
            symbol=symbol,
            timeframe=timeframe,
            type="bearish",
            high=round(price * 0.997, 2),
            low=round(price * 0.992, 2),
            filled_percent=random.randint(0, 80)
        ),
    ]
    
    return {"symbol": symbol, "timeframe": timeframe, "fair_value_gaps": [f.dict() for f in fvgs]}

@market_router.get("/orderblocks/{symbol}")
async def get_order_blocks(symbol: str, timeframe: str = "1H"):
    """Get Order Blocks for symbol"""
    symbol = symbol.upper()
    data = generate_mock_price(symbol)
    price = data["price"]
    
    order_blocks = [
        OrderBlock(
            symbol=symbol,
            timeframe=timeframe,
            type="bullish",
            high=round(price * 0.985, 2),
            low=round(price * 0.978, 2),
            strength="strong",
            mitigated=False
        ),
        OrderBlock(
            symbol=symbol,
            timeframe=timeframe,
            type="bearish",
            high=round(price * 1.022, 2),
            low=round(price * 1.015, 2),
            strength="medium",
            mitigated=False
        ),
    ]
    
    return {"symbol": symbol, "timeframe": timeframe, "order_blocks": [ob.dict() for ob in order_blocks]}

@market_router.get("/premium-discount/{symbol}")
async def get_premium_discount(symbol: str, timeframe: str = "1H"):
    """Get Premium/Discount zones for symbol"""
    symbol = symbol.upper()
    data = generate_mock_price(symbol)
    price = data["price"]
    
    equilibrium = price
    premium_start = round(price * 1.01, 2)
    premium_end = round(price * 1.03, 2)
    discount_start = round(price * 0.97, 2)
    discount_end = round(price * 0.99, 2)
    
    if price > premium_start:
        current_zone = "premium"
    elif price < discount_end:
        current_zone = "discount"
    else:
        current_zone = "equilibrium"
    
    return PremiumDiscount(
        symbol=symbol,
        timeframe=timeframe,
        equilibrium=round(equilibrium, 2),
        premium_zone=[premium_start, premium_end],
        discount_zone=[discount_start, discount_end],
        current_zone=current_zone
    )
