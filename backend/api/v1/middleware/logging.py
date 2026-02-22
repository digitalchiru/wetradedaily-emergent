from fastapi import Request
from datetime import datetime
import logging
import time
from typing import Optional
import json

from ....core.database import get_database
from ..models.audit import AuditLog, ActivityLog

logger = logging.getLogger(__name__)

async def log_request(request: Request, user_id: Optional[str] = None):
    """Log incoming request"""
    logger.info(
        f"Request: {request.method} {request.url.path} "
        f"from {request.client.host if request.client else 'unknown'} "
        f"user: {user_id or 'anonymous'}"
    )

async def log_audit(
    user_id: Optional[str],
    action: str,
    request: Request,
    resource: Optional[str] = None,
    resource_id: Optional[str] = None,
    details: Optional[dict] = None,
    status: str = "success",
    error_message: Optional[str] = None
):
    """Log audit event to database"""
    try:
        db = get_database()
        audit_log = AuditLog(
            user_id=user_id,
            action=action,
            resource=resource,
            resource_id=resource_id,
            details=details,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent"),
            status=status,
            error_message=error_message
        )
        await db.audit_logs.insert_one(audit_log.dict())
    except Exception as e:
        logger.error(f"Failed to log audit: {e}")

async def log_activity(
    user_id: str,
    event_type: str,
    request: Request,
    session_id: Optional[str] = None,
    event_data: Optional[dict] = None,
    page: Optional[str] = None,
    duration_ms: Optional[int] = None
):
    """Log user activity to database"""
    try:
        db = get_database()
        activity_log = ActivityLog(
            user_id=user_id,
            session_id=session_id,
            event_type=event_type,
            event_data=event_data,
            page=page,
            referrer=request.headers.get("referer"),
            duration_ms=duration_ms
        )
        await db.activity_logs.insert_one(activity_log.dict())
    except Exception as e:
        logger.error(f"Failed to log activity: {e}")

class RequestLoggingMiddleware:
    """Middleware to log all requests"""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        
        start_time = time.time()
        
        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                process_time = time.time() - start_time
                logger.info(
                    f"{scope['method']} {scope['path']} "
                    f"completed in {process_time:.3f}s "
                    f"status: {message.get('status', 'unknown')}"
                )
            await send(message)
        
        await self.app(scope, receive, send_wrapper)
