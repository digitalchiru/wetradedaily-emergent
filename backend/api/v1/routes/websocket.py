"""
WebSocket Server for Real-Time Data Broadcasting
Handles client connections, subscriptions, and notifications
"""

import asyncio
import json
import logging
import uuid
from datetime import datetime, timezone
from typing import Dict, Set, Optional
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from core.database import get_database
from core.market_data_engine import get_market_data_engine, MarketDataEngine

logger = logging.getLogger(__name__)

ws_router = APIRouter(tags=["WebSocket"])

# ─── Connection Manager ────────────────────────────────────────────────────────

class ConnectionManager:
    """Manages WebSocket connections and message broadcasting"""
    
    def __init__(self):
        # Active connections: client_id -> WebSocket
        self._connections: Dict[str, WebSocket] = {}
        # User to connections mapping: user_id -> set of client_ids
        self._user_connections: Dict[str, Set[str]] = {}
        # Client to user mapping
        self._client_user: Dict[str, str] = {}
        # Subscriptions: topic -> set of client_ids
        self._subscriptions: Dict[str, Set[str]] = {}
    
    async def connect(self, websocket: WebSocket, client_id: str, user_id: Optional[str] = None):
        """Accept a new WebSocket connection"""
        await websocket.accept()
        self._connections[client_id] = websocket
        
        if user_id:
            self._client_user[client_id] = user_id
            if user_id not in self._user_connections:
                self._user_connections[user_id] = set()
            self._user_connections[user_id].add(client_id)
        
        logger.info(f"Client {client_id} connected (user: {user_id})")
    
    def disconnect(self, client_id: str):
        """Remove a WebSocket connection"""
        if client_id in self._connections:
            del self._connections[client_id]
        
        # Remove from user mapping
        user_id = self._client_user.get(client_id)
        if user_id:
            self._user_connections.get(user_id, set()).discard(client_id)
            del self._client_user[client_id]
        
        # Remove from all subscriptions
        for topic_subs in self._subscriptions.values():
            topic_subs.discard(client_id)
        
        logger.info(f"Client {client_id} disconnected")
    
    def subscribe(self, client_id: str, topic: str):
        """Subscribe a client to a topic"""
        if topic not in self._subscriptions:
            self._subscriptions[topic] = set()
        self._subscriptions[topic].add(client_id)
    
    def unsubscribe(self, client_id: str, topic: str):
        """Unsubscribe a client from a topic"""
        if topic in self._subscriptions:
            self._subscriptions[topic].discard(client_id)
    
    async def send_to_client(self, client_id: str, message: dict):
        """Send message to a specific client"""
        if client_id in self._connections:
            try:
                await self._connections[client_id].send_json(message)
            except Exception as e:
                logger.error(f"Error sending to client {client_id}: {e}")
                self.disconnect(client_id)
    
    async def send_to_user(self, user_id: str, message: dict):
        """Send message to all connections of a user"""
        client_ids = self._user_connections.get(user_id, set())
        for client_id in client_ids:
            await self.send_to_client(client_id, message)
    
    async def broadcast_to_topic(self, topic: str, message: dict):
        """Broadcast message to all subscribers of a topic"""
        client_ids = self._subscriptions.get(topic, set())
        for client_id in list(client_ids):
            await self.send_to_client(client_id, message)
    
    async def broadcast_all(self, message: dict):
        """Broadcast message to all connected clients"""
        for client_id in list(self._connections.keys()):
            await self.send_to_client(client_id, message)
    
    def get_stats(self) -> dict:
        """Get connection statistics"""
        return {
            "total_connections": len(self._connections),
            "unique_users": len(self._user_connections),
            "topics": list(self._subscriptions.keys()),
            "subscriptions": {k: len(v) for k, v in self._subscriptions.items()}
        }

# Global connection manager
connection_manager = ConnectionManager()

# ─── Notification System ───────────────────────────────────────────────────────

class NotificationService:
    """Handles real-time notifications to users"""
    
    def __init__(self, manager: ConnectionManager, db: AsyncIOMotorDatabase):
        self.manager = manager
        self.db = db
    
    async def send_trade_alert(self, user_id: str, alert: dict):
        """Send trade alert notification"""
        notification = {
            "type": "trade_alert",
            "data": alert,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await self.manager.send_to_user(user_id, notification)
        
        # Store in database
        await self.db.notifications.insert_one({
            "user_id": user_id,
            "type": "trade_alert",
            "data": alert,
            "read": False,
            "created_at": datetime.now(timezone.utc)
        })
    
    async def send_price_alert(self, user_id: str, symbol: str, price: float, condition: str):
        """Send price alert notification"""
        notification = {
            "type": "price_alert",
            "data": {
                "symbol": symbol,
                "price": price,
                "condition": condition,
                "message": f"{symbol} has {'reached' if condition == 'equal' else condition} {price}"
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await self.manager.send_to_user(user_id, notification)
        
        await self.db.notifications.insert_one({
            "user_id": user_id,
            "type": "price_alert",
            "data": notification["data"],
            "read": False,
            "created_at": datetime.now(timezone.utc)
        })
    
    async def send_structure_alert(self, user_id: str, symbol: str, alert_type: str, details: dict):
        """Send market structure alert (BOS, CHoCH, etc.)"""
        notification = {
            "type": "structure_alert",
            "data": {
                "symbol": symbol,
                "alert_type": alert_type,
                "details": details,
                "message": f"{alert_type.upper()} detected on {symbol}"
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await self.manager.send_to_user(user_id, notification)
        
        await self.db.notifications.insert_one({
            "user_id": user_id,
            "type": "structure_alert",
            "data": notification["data"],
            "read": False,
            "created_at": datetime.now(timezone.utc)
        })
    
    async def send_liquidity_alert(self, user_id: str, symbol: str, zone_type: str, price: float):
        """Send liquidity grab alert"""
        notification = {
            "type": "liquidity_alert",
            "data": {
                "symbol": symbol,
                "zone_type": zone_type,
                "price": price,
                "message": f"Liquidity swept at {price} on {symbol}"
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await self.manager.send_to_user(user_id, notification)
        
        await self.db.notifications.insert_one({
            "user_id": user_id,
            "type": "liquidity_alert",
            "data": notification["data"],
            "read": False,
            "created_at": datetime.now(timezone.utc)
        })

# ─── WebSocket Endpoint ────────────────────────────────────────────────────────

@ws_router.websocket("/ws/market/{client_id}")
async def market_websocket(
    websocket: WebSocket,
    client_id: str
):
    """
    Main WebSocket endpoint for market data
    
    Message format:
    {
        "action": "subscribe" | "unsubscribe" | "ping",
        "symbol": "BTCUSDT",
        "interval": "1m"
    }
    """
    await connection_manager.connect(websocket, client_id)
    
    try:
        engine = await get_market_data_engine()
        
        while True:
            data = await websocket.receive_json()
            action = data.get("action")
            
            if action == "ping":
                await websocket.send_json({"type": "pong", "timestamp": datetime.now(timezone.utc).isoformat()})
            
            elif action == "subscribe":
                symbol = data.get("symbol", "").upper()
                interval = data.get("interval", "1m")
                
                if symbol:
                    await engine.subscribe_client(client_id, websocket, symbol, interval)
                    connection_manager.subscribe(client_id, f"market:{symbol}")
                    await websocket.send_json({
                        "type": "subscribed",
                        "symbol": symbol,
                        "interval": interval
                    })
            
            elif action == "unsubscribe":
                symbol = data.get("symbol", "").upper()
                if symbol:
                    connection_manager.unsubscribe(client_id, f"market:{symbol}")
                    await websocket.send_json({
                        "type": "unsubscribed",
                        "symbol": symbol
                    })
            
            elif action == "get_analysis":
                symbol = data.get("symbol", "").upper()
                interval = data.get("interval", "1m")
                # Get cached analysis from Redis
                if engine.redis:
                    cached = await engine.redis.get(f"analysis:{symbol}:{interval}")
                    if cached:
                        await websocket.send_json({
                            "type": "analysis",
                            "symbol": symbol,
                            "interval": interval,
                            "data": json.loads(cached)
                        })
    
    except WebSocketDisconnect:
        logger.info(f"Client {client_id} disconnected")
    except Exception as e:
        logger.error(f"WebSocket error for client {client_id}: {e}")
    finally:
        connection_manager.disconnect(client_id)
        engine = await get_market_data_engine()
        await engine.unsubscribe_client(client_id)

@ws_router.websocket("/ws/notifications/{user_id}")
async def notifications_websocket(
    websocket: WebSocket,
    user_id: str
):
    """
    WebSocket endpoint for user notifications
    """
    client_id = f"notif_{user_id}_{uuid.uuid4().hex[:8]}"
    await connection_manager.connect(websocket, client_id, user_id)
    
    try:
        # Send any unread notifications
        db = await get_database()
        unread = await db.notifications.find(
            {"user_id": user_id, "read": False},
            {"_id": 0}
        ).sort("created_at", -1).limit(20).to_list(20)
        
        if unread:
            await websocket.send_json({
                "type": "unread_notifications",
                "data": unread
            })
        
        while True:
            data = await websocket.receive_json()
            action = data.get("action")
            
            if action == "ping":
                await websocket.send_json({"type": "pong"})
            
            elif action == "mark_read":
                notification_ids = data.get("ids", [])
                if notification_ids:
                    await db.notifications.update_many(
                        {"user_id": user_id, "notification_id": {"$in": notification_ids}},
                        {"$set": {"read": True}}
                    )
            
            elif action == "subscribe_alerts":
                # Subscribe to specific alert types
                alert_types = data.get("types", [])
                for alert_type in alert_types:
                    connection_manager.subscribe(client_id, f"alert:{user_id}:{alert_type}")
    
    except WebSocketDisconnect:
        pass
    except Exception as e:
        logger.error(f"Notification WebSocket error: {e}")
    finally:
        connection_manager.disconnect(client_id)

# ─── REST Endpoints for Notifications ──────────────────────────────────────────

from fastapi import APIRouter

notifications_router = APIRouter(prefix="/notifications", tags=["Notifications"])

@notifications_router.get("/")
async def get_notifications(
    user_id: str,
    limit: int = 50,
    unread_only: bool = False,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get user notifications"""
    query = {"user_id": user_id}
    if unread_only:
        query["read"] = False
    
    notifications = await db.notifications.find(
        query,
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    unread_count = await db.notifications.count_documents({"user_id": user_id, "read": False})
    
    return {
        "notifications": notifications,
        "unread_count": unread_count
    }

@notifications_router.post("/mark-read")
async def mark_notifications_read(
    user_id: str,
    notification_ids: list = None,
    mark_all: bool = False,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Mark notifications as read"""
    if mark_all:
        result = await db.notifications.update_many(
            {"user_id": user_id, "read": False},
            {"$set": {"read": True}}
        )
    elif notification_ids:
        result = await db.notifications.update_many(
            {"user_id": user_id, "notification_id": {"$in": notification_ids}},
            {"$set": {"read": True}}
        )
    else:
        return {"success": False, "message": "No notifications specified"}
    
    return {"success": True, "updated": result.modified_count}

# ─── WebSocket Stats Endpoint ──────────────────────────────────────────────────

@ws_router.get("/ws/stats")
async def get_websocket_stats():
    """Get WebSocket connection statistics"""
    engine = await get_market_data_engine()
    
    return {
        "connections": connection_manager.get_stats(),
        "market_engine": await engine.get_status()
    }
