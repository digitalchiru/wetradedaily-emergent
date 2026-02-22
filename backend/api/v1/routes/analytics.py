from fastapi import APIRouter, Request, Depends
from datetime import datetime
import logging
from typing import Optional

from ....core.database import get_database
from ..models.analytics import AnalyticsEvent, AnalyticsEventCreate, UserSession
from ..middleware.auth import get_current_user_optional

logger = logging.getLogger(__name__)
analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])

@analytics_router.post("/event")
async def track_event(
    request: Request,
    event_data: AnalyticsEventCreate,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    """Track analytics event"""
    db = get_database()
    
    user_agent = request.headers.get("user-agent", "")
    
    # Detect device type from user agent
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
    session_id: str,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    """Start a new user session"""
    db = get_database()
    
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
    """Get conversion funnel metrics (Admin endpoint)"""
    db = get_database()
    
    # This would aggregate real data in production
    # Mock response for architecture demonstration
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
