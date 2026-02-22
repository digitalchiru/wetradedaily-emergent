from fastapi import APIRouter, Request, HTTPException, Depends
from typing import Optional
import logging

from ....core.database import get_database
from ..models.user import UserResponse, UserUpdate, UserPreferences
from ..middleware.auth import get_current_user, get_admin_user

logger = logging.getLogger(__name__)
users_router = APIRouter(prefix="/users", tags=["Users"])

@users_router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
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
    update_data: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update current user profile"""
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
async def get_preferences(current_user: dict = Depends(get_current_user)):
    """Get user preferences"""
    db = get_database()
    preferences = await db.user_preferences.find_one({"user_id": current_user["user_id"]})
    
    if not preferences:
        # Create default preferences
        preferences = UserPreferences(user_id=current_user["user_id"]).dict()
        await db.user_preferences.insert_one(preferences)
    
    return preferences

@users_router.patch("/preferences")
async def update_preferences(
    preferences_data: dict,
    current_user: dict = Depends(get_current_user)
):
    """Update user preferences"""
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
    
    return await db.user_preferences.find_one({"user_id": current_user["user_id"]})

# Admin endpoints
@users_router.get("/admin/list")
async def list_users(
    skip: int = 0,
    limit: int = 50,
    admin_user: dict = Depends(get_admin_user)
):
    """List all users (admin only)"""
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
    user_id: str,
    role: str,
    admin_user: dict = Depends(get_admin_user)
):
    """Update user role (admin only)"""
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
    user_id: str,
    status: str,
    admin_user: dict = Depends(get_admin_user)
):
    """Update user subscription status (admin only)"""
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
    
    # Also update subscription collection
    await db.subscriptions.update_one(
        {"user_id": user_id},
        {"$set": {"status": status}}
    )
    
    return {"message": f"User subscription status updated to {status}"}
