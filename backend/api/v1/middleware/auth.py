from fastapi import Request, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional, Dict, Any
import logging
from datetime import datetime

from ....core.security import verify_supabase_token, decode_token
from ....core.database import get_database
from ..models.user import UserRole, SubscriptionStatus

logger = logging.getLogger(__name__)

security = HTTPBearer(auto_error=False)

class AuthError(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=401, detail=detail)

class ForbiddenError(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=403, detail=detail)

async def get_current_user_optional(
    request: Request,
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> Optional[Dict[str, Any]]:
    """Get current user if authenticated, None otherwise"""
    if not credentials:
        return None
    
    try:
        token = credentials.credentials
        # Try Supabase token first
        payload = verify_supabase_token(token)
        if payload:
            user_id = payload.get("sub")
            if user_id:
                db = get_database()
                user = await db.users.find_one({"user_id": user_id})
                if user:
                    return user
        return None
    except Exception as e:
        logger.error(f"Auth error: {e}")
        return None

async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Dict[str, Any]:
    """Get current authenticated user - raises error if not authenticated"""
    if not credentials:
        raise AuthError("Authentication required")
    
    token = credentials.credentials
    payload = verify_supabase_token(token)
    
    if not payload:
        raise AuthError("Invalid or expired token")
    
    user_id = payload.get("sub")
    if not user_id:
        raise AuthError("Invalid token payload")
    
    db = get_database()
    user = await db.users.find_one({"user_id": user_id})
    
    if not user:
        raise AuthError("User not found")
    
    if not user.get("is_active", True):
        raise ForbiddenError("Account is deactivated")
    
    return user

async def get_active_subscriber(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """Ensure user has active subscription"""
    subscription_status = current_user.get("subscription_status", SubscriptionStatus.TRIAL)
    
    if subscription_status not in [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIAL]:
        raise ForbiddenError(
            f"Active subscription required. Current status: {subscription_status}"
        )
    
    return current_user

async def get_admin_user(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """Ensure user is admin"""
    if current_user.get("role") != UserRole.ADMIN:
        raise ForbiddenError("Admin access required")
    
    return current_user

def require_roles(*allowed_roles: str):
    """Decorator to require specific roles"""
    async def role_checker(
        current_user: Dict[str, Any] = Depends(get_current_user)
    ) -> Dict[str, Any]:
        user_role = current_user.get("role", UserRole.FREE_USER)
        if user_role not in allowed_roles:
            raise ForbiddenError(
                f"Access denied. Required roles: {', '.join(allowed_roles)}"
            )
        return current_user
    return role_checker
