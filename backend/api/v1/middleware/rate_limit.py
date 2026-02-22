from fastapi import Request, HTTPException
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import logging

logger = logging.getLogger(__name__)

# Initialize rate limiter
limiter = Limiter(key_func=get_remote_address)

def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    """Handle rate limit exceeded"""
    logger.warning(f"Rate limit exceeded for {get_remote_address(request)}")
    raise HTTPException(
        status_code=429,
        detail="Too many requests. Please try again later."
    )

# Rate limit decorators
def rate_limit(limit: str = "60/minute"):
    """Rate limit decorator"""
    return limiter.limit(limit)

# Specific rate limits for different endpoints
AUTH_RATE_LIMIT = "10/minute"  # Stricter for auth endpoints
API_RATE_LIMIT = "60/minute"   # Standard API rate
HEAVY_RATE_LIMIT = "10/minute" # For resource-intensive endpoints
