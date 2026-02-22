from fastapi import APIRouter, Request, HTTPException, Depends
from typing import Optional
import logging
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from core.database import get_database
from core.security import verify_supabase_token
from api.v1.models.user import UserResponse, UserUpdate, UserPreferences, UserRole, SubscriptionStatus

logger = logging.getLogger(__name__)
users_router = APIRouter(prefix="/users", tags=["Users"])

async def get_current_user(request: Request):
    """Get current authenticated user"""
    auth_header = request.headers.get("authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = auth_header.replace("Bearer ", "")
    payload = verify_supabase_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_id = payload.get("sub")
    db = get_database()
    user = await db.users.find_one({"user_id": user_id})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

async def get_admin_user(request: Request):
    """Get admin user"""
    user = await get_current_user(request)
    if user.get("role") != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

@users_router.get("/profile", response_model=UserResponse)
async def get_profile(request: Request):
    """Get current user profile"""
    current_user = await get_current_user(request)
    return UserResponse(
        id=current_user.get("id", str(current_user.get("_id", ""))),
        user_id=current_user["user_id"],
        email=current_user["email"],
        full_name=current_user.get("full_name"),
        role=current_user["role"],
        subscription_status=current_user["subscription_status"],
        email_verified=current_user.get("email_verified", False),
        created_at=current_user["created_at"],
        last_login=current_user.get("last_login")
    )

@users_router.patch("/profile", response_model=UserResponse)
async def update_profile(
    request: Request,
    update_data: UserUpdate
):
    """Update current user profile"""
    current_user = await get_current_user(request)
    db = get_database()
    
    update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
    
    if update_dict:
        await db.users.update_one(
            {"user_id": current_user["user_id"]},
            {"$set": update_dict}
        )
    
    updated_user = await db.users.find_one({"user_id": current_user["user_id"]})
    
    return UserResponse(
        id=updated_user.get("id", str(updated_user.get("_id", ""))),
        user_id=updated_user["user_id"],
        email=updated_user["email"],
        full_name=updated_user.get("full_name"),
        role=updated_user["role"],
        subscription_status=updated_user["subscription_status"],
        email_verified=updated_user.get("email_verified", False),
        created_at=updated_user["created_at"],
        last_login=updated_user.get("last_login")
    )

@users_router.get("/preferences")
async def get_preferences(request: Request):
    """Get user preferences"""
    current_user = await get_current_user(request)
    db = get_database()
    preferences = await db.user_preferences.find_one({"user_id": current_user["user_id"]})
    
    if not preferences:
        preferences = UserPreferences(user_id=current_user["user_id"]).dict()
        await db.user_preferences.insert_one(preferences)
    
    # Remove MongoDB _id for JSON serialization
    if "_id" in preferences:
        preferences["_id"] = str(preferences["_id"])
    
    return preferences

@users_router.patch("/preferences")
async def update_preferences(
    request: Request,
    preferences_data: dict
):
    """Update user preferences"""
    current_user = await get_current_user(request)
    db = get_database()
    
    allowed_fields = [
        "theme", "default_timeframe", "favorite_symbols",
        "notifications_enabled", "email_notifications", "trading_alerts"
    ]
    
    update_dict = {k: v for k, v in preferences_data.items() if k in allowed_fields}
    
    if update_dict:
        await db.user_preferences.update_one(
            {"user_id": current_user["user_id"]},
            {"$set": update_dict},
            upsert=True
        )
    
    result = await db.user_preferences.find_one({"user_id": current_user["user_id"]})
    if result and "_id" in result:
        result["_id"] = str(result["_id"])
    return result

@users_router.get("/admin/list")
async def list_users(
    request: Request,
    skip: int = 0,
    limit: int = 50
):
    """List all users (admin only)"""
    await get_admin_user(request)
    db = get_database()
    users = await db.users.find().skip(skip).limit(limit).to_list(limit)
    total = await db.users.count_documents({})
    
    return {
        "users": [
            UserResponse(
                id=u.get("id", str(u.get("_id", ""))),
                user_id=u["user_id"],
                email=u["email"],
                full_name=u.get("full_name"),
                role=u["role"],
                subscription_status=u["subscription_status"],
                email_verified=u.get("email_verified", False),
                created_at=u["created_at"],
                last_login=u.get("last_login")
            ) for u in users
        ],
        "total": total,
        "skip": skip,
        "limit": limit
    }

@users_router.patch("/admin/{user_id}/role")
async def update_user_role(
    request: Request,
    user_id: str,
    role: str
):
    """Update user role (admin only)"""
    await get_admin_user(request)
    db = get_database()
    
    valid_roles = ["admin", "paid_user", "free_user"]
    if role not in valid_roles:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of: {valid_roles}")
    
    result = await db.users.update_one(
        {"user_id": user_id},
        {"$set": {"role": role}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": f"User role updated to {role}"}

@users_router.patch("/admin/{user_id}/subscription-status")
async def update_subscription_status(
    request: Request,
    user_id: str,
    status: str
):
    """Update user subscription status (admin only)"""
    await get_admin_user(request)
    db = get_database()
    
    valid_statuses = ["active", "expired", "trial", "blocked"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    result = await db.users.update_one(
        {"user_id": user_id},
        {"$set": {"subscription_status": status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.subscriptions.update_one(
        {"user_id": user_id},
        {"$set": {"status": status}}
    )
    
    return {"message": f"User subscription status updated to {status}"}
