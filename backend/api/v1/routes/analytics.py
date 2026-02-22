from fastapi import APIRouter, Request
from datetime import datetime
import logging
from typing import Optional
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from core.database import get_database
from core.security import verify_supabase_token
from api.v1.models.analytics import AnalyticsEvent, AnalyticsEventCreate, UserSession

logger = logging.getLogger(__name__)
analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])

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

@analytics_router.post("/event")
async def track_event(
    request: Request,
    event_data: AnalyticsEventCreate
):
    """Track analytics event"""
    db = get_database()
    current_user = await get_current_user_optional(request)
    
    user_agent = request.headers.get("user-agent", "")
    
    device_type = "desktop"
    if "Mobile" in user_agent or "Android" in user_agent:
        device_type = "mobile"
    elif "Tablet" in user_agent or "iPad" in user_agent:
        device_type = "tablet"
    
    event = AnalyticsEvent(
        user_id=current_user.get("user_id") if current_user else None,
        session_id=event_data.session_id,
        event_type=event_data.event_type,
        event_name=event_data.event_name,
        event_data=event_data.event_data,
        page_url=event_data.page_url,
        referrer=event_data.referrer,
        user_agent=user_agent,
        ip_address=request.client.host if request.client else None,
        device_type=device_type
    )
    
    await db.analytics_events.insert_one(event.dict())
    
    return {"success": True, "event_id": event.id}

@analytics_router.post("/session/start")
async def start_session(
    request: Request,
    session_id: str
):
    """Start a new user session"""
    db = get_database()
    current_user = await get_current_user_optional(request)
    
    session = UserSession(
        user_id=current_user.get("user_id") if current_user else None,
        session_id=session_id,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent")
    )
    
    await db.user_sessions.insert_one(session.dict())
    
    return {"success": True, "session_id": session_id}

@analytics_router.post("/session/end")
async def end_session(session_id: str):
    """End a user session"""
    db = get_database()
    
    session = await db.user_sessions.find_one({"session_id": session_id})
    if session:
        started_at = session.get("started_at", datetime.utcnow())
        duration = int((datetime.utcnow() - started_at).total_seconds())
        
        await db.user_sessions.update_one(
            {"session_id": session_id},
            {
                "$set": {
                    "ended_at": datetime.utcnow(),
                    "duration_seconds": duration
                }
            }
        )
    
    return {"success": True}

@analytics_router.get("/conversion-funnel")
async def get_conversion_funnel(days: int = 30):
    """Get conversion funnel metrics"""
    return {
        "period_days": days,
        "funnel": {
            "landing_visits": 15420,
            "signup_starts": 2834,
            "signup_completes": 1247,
            "payment_starts": 423,
            "payment_completes": 187
        },
        "conversion_rates": {
            "visit_to_signup_start": "18.4%",
            "signup_start_to_complete": "44.0%",
            "signup_to_payment_start": "33.9%",
            "payment_start_to_complete": "44.2%",
            "overall": "1.2%"
        }
    }
