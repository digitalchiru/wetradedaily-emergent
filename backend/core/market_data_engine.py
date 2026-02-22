"""
Market Data Engine - Centralized Real-Time Data Hub
Connects to Binance (Crypto) and Twelve Data (Forex/Stocks)
Normalizes data and broadcasts via WebSocket
"""

import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Dict, List, Optional, Set, Callable
from dataclasses import dataclass, asdict
from enum import Enum
import websockets
import redis.asyncio as redis
from binance import AsyncClient, BinanceSocketManager

logger = logging.getLogger(__name__)

# ─── Data Models ───────────────────────────────────────────────────────────────

class MarketType(str, Enum):
    CRYPTO = "crypto"
    FOREX = "forex"
    STOCK = "stock"

class DataProvider(str, Enum):
    BINANCE = "binance"
    TWELVE_DATA = "twelvedata"

@dataclass
class OHLCV:
    """Standardized OHLCV candle format"""
    symbol: str
    timestamp: int  # Unix timestamp in seconds
    open: float
    high: float
    low: float
    close: float
    volume: float
    interval: str
    provider: str
    market_type: str
    is_closed: bool = False
    
    def to_dict(self) -> dict:
        return asdict(self)

@dataclass
class Tick:
    """Real-time tick/price update"""
    symbol: str
    price: float
    timestamp: int
    volume: float
    change_24h: float
    change_percent_24h: float
    provider: str
    market_type: str
    
    def to_dict(self) -> dict:
        return asdict(self)

@dataclass
class MarketStructure:
    """SMC Market Structure Analysis"""
    symbol: str
    interval: str
    trend: str  # "uptrend", "downtrend", "ranging"
    last_hh: Optional[float] = None  # Higher High
    last_hl: Optional[float] = None  # Higher Low
    last_lh: Optional[float] = None  # Lower High
    last_ll: Optional[float] = None  # Lower Low
    bos_detected: bool = False  # Break of Structure
    choch_detected: bool = False  # Change of Character
    premium_zone: Optional[tuple] = None  # (start, end)
    discount_zone: Optional[tuple] = None  # (start, end)
    fair_value_gaps: List[dict] = None
    liquidity_zones: List[dict] = None
    
    def to_dict(self) -> dict:
        return asdict(self)

# ─── Symbol Subscription Manager ───────────────────────────────────────────────

class SubscriptionManager:
    """Manages symbol subscriptions across providers"""
    
    def __init__(self):
        self._subscriptions: Dict[str, Set[str]] = {}  # symbol -> set of client_ids
        self._symbol_providers: Dict[str, DataProvider] = {}
        self._symbol_market_type: Dict[str, MarketType] = {}
    
    def subscribe(self, symbol: str, client_id: str, provider: DataProvider, market_type: MarketType):
        """Subscribe a client to a symbol"""
        if symbol not in self._subscriptions:
            self._subscriptions[symbol] = set()
            self._symbol_providers[symbol] = provider
            self._symbol_market_type[symbol] = market_type
        self._subscriptions[symbol].add(client_id)
        logger.info(f"Client {client_id} subscribed to {symbol}")
    
    def unsubscribe(self, symbol: str, client_id: str):
        """Unsubscribe a client from a symbol"""
        if symbol in self._subscriptions:
            self._subscriptions[symbol].discard(client_id)
            if not self._subscriptions[symbol]:
                del self._subscriptions[symbol]
                del self._symbol_providers[symbol]
                del self._symbol_market_type[symbol]
    
    def unsubscribe_all(self, client_id: str):
        """Unsubscribe client from all symbols"""
        for symbol in list(self._subscriptions.keys()):
            self.unsubscribe(symbol, client_id)
    
    def get_subscribers(self, symbol: str) -> Set[str]:
        """Get all subscribers for a symbol"""
        return self._subscriptions.get(symbol, set())
    
    def get_active_symbols(self) -> List[str]:
        """Get all symbols with active subscriptions"""
        return list(self._subscriptions.keys())
    
    def get_provider(self, symbol: str) -> Optional[DataProvider]:
        """Get provider for a symbol"""
        return self._symbol_providers.get(symbol)
    
    def get_market_type(self, symbol: str) -> Optional[MarketType]:
        """Get market type for a symbol"""
        return self._symbol_market_type.get(symbol)

# ─── Binance Data Provider ─────────────────────────────────────────────────────

class BinanceProvider:
    """Binance WebSocket data provider for crypto"""
    
    SUPPORTED_INTERVALS = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"]
    
    def __init__(self, on_candle: Callable, on_tick: Callable):
        self.client: Optional[AsyncClient] = None
        self.bm: Optional[BinanceSocketManager] = None
        self.on_candle = on_candle
        self.on_tick = on_tick
        self._active_streams: Dict[str, asyncio.Task] = {}
        self._running = False
    
    async def connect(self):
        """Initialize Binance client"""
        try:
            self.client = await AsyncClient.create()
            self.bm = BinanceSocketManager(self.client)
            self._running = True
            logger.info("Connected to Binance")
        except Exception as e:
            logger.error(f"Failed to connect to Binance: {e}")
            raise
    
    async def disconnect(self):
        """Close Binance connection"""
        self._running = False
        for task in self._active_streams.values():
            task.cancel()
        if self.client:
            await self.client.close_connection()
        logger.info("Disconnected from Binance")
    
    async def subscribe_kline(self, symbol: str, interval: str = "1m"):
        """Subscribe to kline/candlestick stream"""
        stream_key = f"{symbol.lower()}_{interval}"
        
        if stream_key in self._active_streams:
            return  # Already subscribed
        
        async def kline_handler():
            try:
                async with self.bm.kline_socket(symbol=symbol.upper(), interval=interval) as stream:
                    while self._running:
                        msg = await stream.recv()
                        if msg and "k" in msg:
                            kline = msg["k"]
                            candle = OHLCV(
                                symbol=msg["s"],
                                timestamp=int(kline["t"] / 1000),
                                open=float(kline["o"]),
                                high=float(kline["h"]),
                                low=float(kline["l"]),
                                close=float(kline["c"]),
                                volume=float(kline["v"]),
                                interval=kline["i"],
                                provider=DataProvider.BINANCE.value,
                                market_type=MarketType.CRYPTO.value,
                                is_closed=kline["x"]
                            )
                            await self.on_candle(candle)
            except asyncio.CancelledError:
                pass
            except Exception as e:
                logger.error(f"Binance kline stream error for {symbol}: {e}")
        
        self._active_streams[stream_key] = asyncio.create_task(kline_handler())
        logger.info(f"Subscribed to Binance kline: {symbol} {interval}")
    
    async def subscribe_ticker(self, symbol: str):
        """Subscribe to 24h ticker stream"""
        stream_key = f"{symbol.lower()}_ticker"
        
        if stream_key in self._active_streams:
            return
        
        async def ticker_handler():
            try:
                async with self.bm.symbol_ticker_socket(symbol=symbol.upper()) as stream:
                    while self._running:
                        msg = await stream.recv()
                        if msg:
                            tick = Tick(
                                symbol=msg["s"],
                                price=float(msg["c"]),
                                timestamp=int(datetime.now(timezone.utc).timestamp()),
                                volume=float(msg.get("v", 0)),
                                change_24h=float(msg.get("p", 0)),
                                change_percent_24h=float(msg.get("P", 0)),
                                provider=DataProvider.BINANCE.value,
                                market_type=MarketType.CRYPTO.value
                            )
                            await self.on_tick(tick)
            except asyncio.CancelledError:
                pass
            except Exception as e:
                logger.error(f"Binance ticker stream error for {symbol}: {e}")
        
        self._active_streams[stream_key] = asyncio.create_task(ticker_handler())
    
    async def get_historical_klines(self, symbol: str, interval: str, limit: int = 500) -> List[OHLCV]:
        """Fetch historical klines via REST API"""
        try:
            klines = await self.client.get_klines(
                symbol=symbol.upper(),
                interval=interval,
                limit=limit
            )
            
            return [
                OHLCV(
                    symbol=symbol.upper(),
                    timestamp=int(k[0] / 1000),
                    open=float(k[1]),
                    high=float(k[2]),
                    low=float(k[3]),
                    close=float(k[4]),
                    volume=float(k[5]),
                    interval=interval,
                    provider=DataProvider.BINANCE.value,
                    market_type=MarketType.CRYPTO.value,
                    is_closed=True
                )
                for k in klines
            ]
        except Exception as e:
            logger.error(f"Failed to fetch historical klines: {e}")
            return []

# ─── Twelve Data Provider ──────────────────────────────────────────────────────

class TwelveDataProvider:
    """Twelve Data WebSocket provider for Forex/Stocks"""
    
    def __init__(self, api_key: str, on_candle: Callable, on_tick: Callable):
        self.api_key = api_key
        self.on_candle = on_candle
        self.on_tick = on_tick
        self._ws = None
        self._running = False
        self._subscribed_symbols: Set[str] = set()
    
    async def connect(self):
        """Connect to Twelve Data WebSocket"""
        try:
            self._ws = await websockets.connect(
                f"wss://ws.twelvedata.com/v1/quotes/price?apikey={self.api_key}"
            )
            self._running = True
            asyncio.create_task(self._message_handler())
            logger.info("Connected to Twelve Data")
        except Exception as e:
            logger.error(f"Failed to connect to Twelve Data: {e}")
            raise
    
    async def disconnect(self):
        """Disconnect from Twelve Data"""
        self._running = False
        if self._ws:
            await self._ws.close()
        logger.info("Disconnected from Twelve Data")
    
    async def subscribe(self, symbols: List[str]):
        """Subscribe to symbols"""
        if not self._ws:
            return
        
        for symbol in symbols:
            if symbol not in self._subscribed_symbols:
                msg = {"action": "subscribe", "params": {"symbols": symbol}}
                await self._ws.send(json.dumps(msg))
                self._subscribed_symbols.add(symbol)
                logger.info(f"Subscribed to Twelve Data: {symbol}")
    
    async def unsubscribe(self, symbols: List[str]):
        """Unsubscribe from symbols"""
        if not self._ws:
            return
        
        for symbol in symbols:
            if symbol in self._subscribed_symbols:
                msg = {"action": "unsubscribe", "params": {"symbols": symbol}}
                await self._ws.send(json.dumps(msg))
                self._subscribed_symbols.discard(symbol)
    
    async def _message_handler(self):
        """Handle incoming WebSocket messages"""
        try:
            while self._running and self._ws:
                msg = await self._ws.recv()
                data = json.loads(msg)
                
                if data.get("event") == "price":
                    # Determine market type
                    symbol = data.get("symbol", "")
                    market_type = MarketType.FOREX if "/" in symbol else MarketType.STOCK
                    
                    tick = Tick(
                        symbol=symbol,
                        price=float(data.get("price", 0)),
                        timestamp=int(data.get("timestamp", datetime.now(timezone.utc).timestamp())),
                        volume=float(data.get("day_volume", 0)),
                        change_24h=float(data.get("change", 0)),
                        change_percent_24h=float(data.get("percent_change", 0)),
                        provider=DataProvider.TWELVE_DATA.value,
                        market_type=market_type.value
                    )
                    await self.on_tick(tick)
        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.error(f"Twelve Data message handler error: {e}")

# ─── SMC Analysis Engine ───────────────────────────────────────────────────────

class SMCAnalysisEngine:
    """Server-side Smart Money Concepts calculations"""
    
    @staticmethod
    def detect_swing_points(candles: List[OHLCV], lookback: int = 5) -> dict:
        """Detect swing highs and lows"""
        if len(candles) < lookback * 2 + 1:
            return {"swing_highs": [], "swing_lows": []}
        
        swing_highs = []
        swing_lows = []
        
        for i in range(lookback, len(candles) - lookback):
            # Check for swing high
            is_swing_high = True
            for j in range(1, lookback + 1):
                if candles[i].high <= candles[i-j].high or candles[i].high <= candles[i+j].high:
                    is_swing_high = False
                    break
            if is_swing_high:
                swing_highs.append({
                    "timestamp": candles[i].timestamp,
                    "price": candles[i].high,
                    "index": i
                })
            
            # Check for swing low
            is_swing_low = True
            for j in range(1, lookback + 1):
                if candles[i].low >= candles[i-j].low or candles[i].low >= candles[i+j].low:
                    is_swing_low = False
                    break
            if is_swing_low:
                swing_lows.append({
                    "timestamp": candles[i].timestamp,
                    "price": candles[i].low,
                    "index": i
                })
        
        return {"swing_highs": swing_highs, "swing_lows": swing_lows}
    
    @staticmethod
    def detect_market_structure(candles: List[OHLCV]) -> MarketStructure:
        """Detect market structure (HH, HL, LH, LL, BOS, CHoCH)"""
        if len(candles) < 20:
            return MarketStructure(
                symbol=candles[0].symbol if candles else "",
                interval=candles[0].interval if candles else "",
                trend="unknown"
            )
        
        swings = SMCAnalysisEngine.detect_swing_points(candles)
        swing_highs = swings["swing_highs"]
        swing_lows = swings["swing_lows"]
        
        # Determine trend
        trend = "ranging"
        last_hh = None
        last_hl = None
        last_lh = None
        last_ll = None
        bos_detected = False
        choch_detected = False
        
        if len(swing_highs) >= 2 and len(swing_lows) >= 2:
            # Check for uptrend (HH + HL)
            if swing_highs[-1]["price"] > swing_highs[-2]["price"]:
                last_hh = swing_highs[-1]["price"]
                if swing_lows[-1]["price"] > swing_lows[-2]["price"]:
                    last_hl = swing_lows[-1]["price"]
                    trend = "uptrend"
            
            # Check for downtrend (LH + LL)
            if swing_highs[-1]["price"] < swing_highs[-2]["price"]:
                last_lh = swing_highs[-1]["price"]
                if swing_lows[-1]["price"] < swing_lows[-2]["price"]:
                    last_ll = swing_lows[-1]["price"]
                    trend = "downtrend"
            
            # BOS detection (Break of Structure)
            current_price = candles[-1].close
            if trend == "uptrend" and current_price < swing_lows[-1]["price"]:
                bos_detected = True
            elif trend == "downtrend" and current_price > swing_highs[-1]["price"]:
                bos_detected = True
            
            # CHoCH detection (Change of Character)
            if len(swing_highs) >= 3 and len(swing_lows) >= 3:
                prev_trend = "uptrend" if swing_highs[-2]["price"] > swing_highs[-3]["price"] else "downtrend"
                if prev_trend != trend:
                    choch_detected = True
        
        # Calculate premium/discount zones
        if swing_highs and swing_lows:
            range_high = max(sh["price"] for sh in swing_highs[-5:]) if len(swing_highs) >= 5 else swing_highs[-1]["price"]
            range_low = min(sl["price"] for sl in swing_lows[-5:]) if len(swing_lows) >= 5 else swing_lows[-1]["price"]
            range_mid = (range_high + range_low) / 2
            
            premium_zone = (range_mid, range_high)
            discount_zone = (range_low, range_mid)
        else:
            premium_zone = None
            discount_zone = None
        
        return MarketStructure(
            symbol=candles[0].symbol,
            interval=candles[0].interval,
            trend=trend,
            last_hh=last_hh,
            last_hl=last_hl,
            last_lh=last_lh,
            last_ll=last_ll,
            bos_detected=bos_detected,
            choch_detected=choch_detected,
            premium_zone=premium_zone,
            discount_zone=discount_zone,
            fair_value_gaps=[],
            liquidity_zones=[]
        )
    
    @staticmethod
    def detect_fair_value_gaps(candles: List[OHLCV]) -> List[dict]:
        """Detect Fair Value Gaps (FVG)"""
        fvgs = []
        
        for i in range(2, len(candles)):
            # Bullish FVG: Gap between candle[i-2].high and candle[i].low
            if candles[i].low > candles[i-2].high:
                fvgs.append({
                    "type": "bullish",
                    "top": candles[i].low,
                    "bottom": candles[i-2].high,
                    "timestamp": candles[i-1].timestamp,
                    "filled": candles[-1].low <= candles[i].low
                })
            
            # Bearish FVG: Gap between candle[i-2].low and candle[i].high
            if candles[i].high < candles[i-2].low:
                fvgs.append({
                    "type": "bearish",
                    "top": candles[i-2].low,
                    "bottom": candles[i].high,
                    "timestamp": candles[i-1].timestamp,
                    "filled": candles[-1].high >= candles[i].high
                })
        
        # Return only unfilled or recent FVGs
        return [fvg for fvg in fvgs if not fvg["filled"]][-10:]
    
    @staticmethod
    def detect_liquidity_zones(candles: List[OHLCV], swings: dict) -> List[dict]:
        """Detect liquidity zones (equal highs/lows, stop hunts)"""
        zones = []
        
        swing_highs = swings["swing_highs"]
        swing_lows = swings["swing_lows"]
        
        # Find equal highs (liquidity above)
        for i in range(len(swing_highs) - 1):
            for j in range(i + 1, len(swing_highs)):
                diff = abs(swing_highs[i]["price"] - swing_highs[j]["price"])
                avg_price = (swing_highs[i]["price"] + swing_highs[j]["price"]) / 2
                if diff / avg_price < 0.002:  # Within 0.2%
                    zones.append({
                        "type": "buy_side_liquidity",
                        "price": avg_price,
                        "strength": j - i,  # More touches = stronger
                        "swept": candles[-1].high > avg_price
                    })
        
        # Find equal lows (liquidity below)
        for i in range(len(swing_lows) - 1):
            for j in range(i + 1, len(swing_lows)):
                diff = abs(swing_lows[i]["price"] - swing_lows[j]["price"])
                avg_price = (swing_lows[i]["price"] + swing_lows[j]["price"]) / 2
                if diff / avg_price < 0.002:
                    zones.append({
                        "type": "sell_side_liquidity",
                        "price": avg_price,
                        "strength": j - i,
                        "swept": candles[-1].low < avg_price
                    })
        
        return zones[:10]  # Return top 10 zones

# ─── Market Data Engine ────────────────────────────────────────────────────────

class MarketDataEngine:
    """Main market data engine - coordinates all providers and analysis"""
    
    def __init__(self, redis_url: str = "redis://localhost", twelve_data_key: str = ""):
        self.redis_url = redis_url
        self.redis: Optional[redis.Redis] = None
        self.subscription_manager = SubscriptionManager()
        self.smc_engine = SMCAnalysisEngine()
        
        # Providers
        self.binance: Optional[BinanceProvider] = None
        self.twelve_data: Optional[TwelveDataProvider] = None
        self.twelve_data_key = twelve_data_key
        
        # WebSocket clients
        self._clients: Dict[str, websockets.WebSocketServerProtocol] = {}
        
        # Candle buffer for analysis
        self._candle_buffer: Dict[str, List[OHLCV]] = {}  # symbol_interval -> candles
        
        self._running = False
    
    async def start(self):
        """Start the market data engine"""
        try:
            # Connect to Redis
            self.redis = redis.from_url(self.redis_url)
            logger.info("Connected to Redis")
            
            # Initialize Binance (may fail in some regions)
            try:
                self.binance = BinanceProvider(
                    on_candle=self._on_candle,
                    on_tick=self._on_tick
                )
                await self.binance.connect()
            except Exception as e:
                logger.warning(f"Binance connection failed (region restricted?): {e}")
                self.binance = None
            
            # Initialize Twelve Data (if API key provided)
            if self.twelve_data_key:
                try:
                    self.twelve_data = TwelveDataProvider(
                        api_key=self.twelve_data_key,
                        on_candle=self._on_candle,
                        on_tick=self._on_tick
                    )
                    await self.twelve_data.connect()
                except Exception as e:
                    logger.warning(f"Twelve Data connection failed: {e}")
                    self.twelve_data = None
            
            self._running = True
            logger.info("Market Data Engine started")
            
        except Exception as e:
            logger.error(f"Failed to start Market Data Engine: {e}")
            # Don't raise - allow server to start without market data
            self._running = False
    
    async def stop(self):
        """Stop the market data engine"""
        self._running = False
        
        if self.binance:
            await self.binance.disconnect()
        if self.twelve_data:
            await self.twelve_data.disconnect()
        if self.redis:
            await self.redis.close()
        
        logger.info("Market Data Engine stopped")
    
    async def _on_candle(self, candle: OHLCV):
        """Handle incoming candle data"""
        buffer_key = f"{candle.symbol}_{candle.interval}"
        
        # Update buffer
        if buffer_key not in self._candle_buffer:
            self._candle_buffer[buffer_key] = []
        
        buffer = self._candle_buffer[buffer_key]
        
        # Update or append candle
        if buffer and buffer[-1].timestamp == candle.timestamp:
            buffer[-1] = candle
        else:
            buffer.append(candle)
            # Keep only last 500 candles
            if len(buffer) > 500:
                buffer.pop(0)
        
        # Cache in Redis
        await self.redis.setex(
            f"candle:{candle.symbol}:{candle.interval}",
            300,  # 5 min TTL
            json.dumps(candle.to_dict())
        )
        
        # Run SMC analysis on closed candles
        analysis = None
        if candle.is_closed and len(buffer) >= 20:
            analysis = self.smc_engine.detect_market_structure(buffer)
            fvgs = self.smc_engine.detect_fair_value_gaps(buffer)
            swings = self.smc_engine.detect_swing_points(buffer)
            liquidity = self.smc_engine.detect_liquidity_zones(buffer, swings)
            
            analysis.fair_value_gaps = fvgs
            analysis.liquidity_zones = liquidity
            
            # Cache analysis
            await self.redis.setex(
                f"analysis:{candle.symbol}:{candle.interval}",
                60,  # 1 min TTL
                json.dumps(analysis.to_dict())
            )
        
        # Broadcast to subscribers
        subscribers = self.subscription_manager.get_subscribers(candle.symbol)
        message = {
            "type": "candle",
            "data": candle.to_dict(),
            "analysis": analysis.to_dict() if analysis else None
        }
        
        await self._broadcast(subscribers, message)
    
    async def _on_tick(self, tick: Tick):
        """Handle incoming tick data"""
        # Cache in Redis
        await self.redis.setex(
            f"tick:{tick.symbol}",
            60,
            json.dumps(tick.to_dict())
        )
        
        # Broadcast to subscribers
        subscribers = self.subscription_manager.get_subscribers(tick.symbol)
        message = {
            "type": "tick",
            "data": tick.to_dict()
        }
        
        await self._broadcast(subscribers, message)
    
    async def _broadcast(self, client_ids: Set[str], message: dict):
        """Broadcast message to client WebSockets"""
        msg_str = json.dumps(message)
        
        for client_id in client_ids:
            if client_id in self._clients:
                try:
                    await self._clients[client_id].send(msg_str)
                except Exception as e:
                    logger.error(f"Failed to send to client {client_id}: {e}")
    
    async def subscribe_client(
        self,
        client_id: str,
        websocket: websockets.WebSocketServerProtocol,
        symbol: str,
        interval: str = "1m"
    ):
        """Subscribe a WebSocket client to a symbol"""
        self._clients[client_id] = websocket
        
        # Determine provider and market type
        if symbol.endswith("USDT") or symbol.endswith("BTC"):
            provider = DataProvider.BINANCE
            market_type = MarketType.CRYPTO
            
            # Subscribe via Binance
            await self.binance.subscribe_kline(symbol, interval)
            await self.binance.subscribe_ticker(symbol)
            
            # Send historical data
            history = await self.binance.get_historical_klines(symbol, interval, 200)
            if history:
                await websocket.send(json.dumps({
                    "type": "history",
                    "symbol": symbol,
                    "interval": interval,
                    "data": [c.to_dict() for c in history]
                }))
        else:
            provider = DataProvider.TWELVE_DATA
            market_type = MarketType.FOREX if "/" in symbol else MarketType.STOCK
            
            if self.twelve_data:
                await self.twelve_data.subscribe([symbol])
        
        self.subscription_manager.subscribe(symbol, client_id, provider, market_type)
    
    async def unsubscribe_client(self, client_id: str):
        """Unsubscribe a client from all symbols"""
        self.subscription_manager.unsubscribe_all(client_id)
        if client_id in self._clients:
            del self._clients[client_id]
    
    async def get_status(self) -> dict:
        """Get engine status"""
        return {
            "running": self._running,
            "active_symbols": self.subscription_manager.get_active_symbols(),
            "connected_clients": len(self._clients),
            "binance_connected": self.binance is not None,
            "twelve_data_connected": self.twelve_data is not None,
            "redis_connected": self.redis is not None
        }

# Global instance
market_data_engine: Optional[MarketDataEngine] = None

async def get_market_data_engine() -> MarketDataEngine:
    """Get or create market data engine instance"""
    global market_data_engine
    if market_data_engine is None:
        market_data_engine = MarketDataEngine()
    return market_data_engine
