"""
WeTradeDaily - Institutional Trading Platform
Main FastAPI Application Server
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
import time

from core.config import settings
from core.database import connect_to_mongo, close_mongo_connection
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# Rate limiter
limiter = Limiter(key_func=get_remote_address)

def rate_limit_exceeded_handler(request, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=429,
        content={"error": "Too many requests. Please try again later."}
    )

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    # Startup
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    await connect_to_mongo()
    logger.info("Application startup complete")
    
    yield
    
    # Shutdown
    logger.info("Shutting down application...")
    await close_mongo_connection()
    logger.info("Application shutdown complete")

# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    description="Institutional-Grade Smart Money Trading Platform",
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Add rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    logger.info(
        f"{request.method} {request.url.path} "
        f"completed in {process_time:.3f}s "
        f"status: {response.status_code}"
    )
    
    response.headers["X-Process-Time"] = str(process_time)
    return response

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": "An unexpected error occurred. Please try again later."
        }
    )

# Include API v1 routers - import here to avoid circular imports
from api.v1.routes.auth import auth_router
from api.v1.routes.users import users_router
from api.v1.routes.market import market_router
from api.v1.routes.analytics import analytics_router
from api.v1.routes.health import health_router
from api.v1.routes.subscriptions import subscriptions_router
from api.v1.routes.trade_room import trade_room_router
from api.v1.routes.broker_xray import broker_xray_router
from api.v1.routes.user_accounts import user_accounts_router
from api.v1.routes.strategy_vault import strategy_vault_router
from api.v1.routes.performance_lab import performance_lab_router
from api.v1.routes.dashboard import dashboard_router
from api.v1.routes.user_profile import profile_router

app.include_router(health_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(subscriptions_router, prefix="/api/v1")
app.include_router(market_router, prefix="/api/v1")
app.include_router(analytics_router, prefix="/api/v1")
app.include_router(trade_room_router, prefix="/api/v1")
app.include_router(broker_xray_router, prefix="/api/v1")
app.include_router(user_accounts_router, prefix="/api/v1")
app.include_router(strategy_vault_router, prefix="/api/v1")
app.include_router(performance_lab_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")
app.include_router(profile_router, prefix="/api/v1")

# Root endpoint
@app.get("/api")
async def root():
    return {
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "operational",
        "documentation": "/api/docs"
    }

# Legacy support - redirect old endpoints
@app.get("/api/health")
async def legacy_health():
    return {"status": "healthy", "redirect": "Use /api/v1/health instead"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=8001,
        reload=True
    )
