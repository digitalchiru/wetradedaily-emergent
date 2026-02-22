from fastapi import APIRouter
from datetime import datetime
import logging

from ....core.database import get_database
from ....core.config import settings

logger = logging.getLogger(__name__)
health_router = APIRouter(tags=["Health"])

@health_router.get("/health")
async def health_check():
    """Basic health check endpoint"""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": datetime.utcnow().isoformat()
    }

@health_router.get("/health/detailed")
async def detailed_health_check():
    """Detailed health check with dependency status"""
    health_status = {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": datetime.utcnow().isoformat(),
        "dependencies": {}
    }
    
    # Check MongoDB
    try:
        db = get_database()
        await db.command("ping")
        health_status["dependencies"]["mongodb"] = {
            "status": "healthy",
            "latency_ms": 0  # Would measure actual latency in production
        }
    except Exception as e:
        health_status["dependencies"]["mongodb"] = {
            "status": "unhealthy",
            "error": str(e)
        }
        health_status["status"] = "degraded"
    
    # Check Supabase configuration
    if settings.SUPABASE_URL and settings.SUPABASE_KEY:
        health_status["dependencies"]["supabase"] = {"status": "configured"}
    else:
        health_status["dependencies"]["supabase"] = {"status": "not_configured"}
    
    # Check Razorpay configuration
    if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
        health_status["dependencies"]["razorpay"] = {"status": "configured"}
    else:
        health_status["dependencies"]["razorpay"] = {"status": "not_configured"}
    
    return health_status

@health_router.get("/ready")
async def readiness_check():
    """Kubernetes readiness probe"""
    try:
        db = get_database()
        await db.command("ping")
        return {"ready": True}
    except Exception:
        return {"ready": False}
