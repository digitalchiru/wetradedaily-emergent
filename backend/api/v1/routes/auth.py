from fastapi import APIRouter, Request, HTTPException, Depends, BackgroundTasks
from datetime import datetime, timedelta
import uuid
import logging
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from core.database import get_database
from core.security import get_password_hash, verify_password, create_access_token, verify_supabase_token
from api.v1.models.user import (
    UserCreate, UserLogin, UserInDB, UserResponse, 
    PasswordReset, PasswordResetConfirm, UserRole, SubscriptionStatus, UserPreferences
)
from api.v1.models.subscription import Subscription
from api.v1.models.audit import AuditAction

logger = logging.getLogger(__name__)
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

async def log_audit(
    user_id, action, request, resource=None, resource_id=None, details=None, status="success", error_message=None
):
    """Log audit event to database"""
    try:
        from api.v1.models.audit import AuditLog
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

@auth_router.post("/register", response_model=UserResponse)
async def register(
    request: Request,
    user_data: UserCreate,
    background_tasks: BackgroundTasks
):
    """Register a new user"""
    db = get_database()
    
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user in database
    user_id = str(uuid.uuid4())
    user = UserInDB(
        user_id=user_id,
        email=user_data.email,
        full_name=user_data.full_name,
        phone=user_data.phone,
        role=UserRole.FREE_USER,
        subscription_status=SubscriptionStatus.TRIAL
    )
    
    await db.users.insert_one(user.dict())
    
    # Create default preferences
    preferences = UserPreferences(user_id=user_id)
    await db.user_preferences.insert_one(preferences.dict())
    
    # Create trial subscription
    trial_subscription = Subscription(
        user_id=user_id,
        status=SubscriptionStatus.TRIAL,
        trial_start=datetime.utcnow(),
        trial_end=datetime.utcnow() + timedelta(days=7)
    )
    await db.subscriptions.insert_one(trial_subscription.dict())
    
    # Log audit
    background_tasks.add_task(
        log_audit, user_id, AuditAction.REGISTER, request,
        "user", user_id
    )
    
    logger.info(f"New user registered: {user_data.email}")
    
    return UserResponse(
        id=user.id,
        user_id=user.user_id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        subscription_status=user.subscription_status,
        email_verified=user.email_verified,
        created_at=user.created_at,
        last_login=user.last_login
    )

@auth_router.post("/sync-supabase-user", response_model=UserResponse)
async def sync_supabase_user(
    request: Request,
    background_tasks: BackgroundTasks
):
    """Sync user from Supabase after OAuth/email auth"""
    auth_header = request.headers.get("authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    
    token = auth_header.replace("Bearer ", "")
    payload = verify_supabase_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    supabase_user_id = payload.get("sub")
    email = payload.get("email")
    
    if not supabase_user_id or not email:
        raise HTTPException(status_code=400, detail="Invalid token payload")
    
    db = get_database()
    
    # Check if user exists
    existing_user = await db.users.find_one({"user_id": supabase_user_id})
    
    if existing_user:
        # Update last login
        await db.users.update_one(
            {"user_id": supabase_user_id},
            {
                "$set": {
                    "last_login": datetime.utcnow(),
                    "last_login_ip": request.client.host if request.client else None
                },
                "$inc": {"login_count": 1}
            }
        )
        user = await db.users.find_one({"user_id": supabase_user_id})
    else:
        # Create new user
        user = UserInDB(
            user_id=supabase_user_id,
            email=email,
            full_name=payload.get("user_metadata", {}).get("full_name"),
            email_verified=payload.get("email_confirmed_at") is not None,
            role=UserRole.FREE_USER,
            subscription_status=SubscriptionStatus.TRIAL,
            last_login=datetime.utcnow(),
            last_login_ip=request.client.host if request.client else None,
            login_count=1
        )
        
        await db.users.insert_one(user.dict())
        
        # Create default preferences
        preferences = UserPreferences(user_id=supabase_user_id)
        await db.user_preferences.insert_one(preferences.dict())
        
        # Create trial subscription
        trial_subscription = Subscription(
            user_id=supabase_user_id,
            status=SubscriptionStatus.TRIAL,
            trial_start=datetime.utcnow(),
            trial_end=datetime.utcnow() + timedelta(days=7)
        )
        await db.subscriptions.insert_one(trial_subscription.dict())
        
        user = user.dict()
        logger.info(f"New Supabase user synced: {email}")
    
    # Log audit
    background_tasks.add_task(
        log_audit, supabase_user_id, AuditAction.LOGIN, request
    )
    
    return UserResponse(
        id=user.get("id", user.get("_id", "")),
        user_id=user["user_id"],
        email=user["email"],
        full_name=user.get("full_name"),
        role=user["role"],
        subscription_status=user["subscription_status"],
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"],
        last_login=user.get("last_login")
    )

@auth_router.post("/logout")
async def logout(
    request: Request,
    background_tasks: BackgroundTasks
):
    """Logout user"""
    auth_header = request.headers.get("authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header.replace("Bearer ", "")
        payload = verify_supabase_token(token)
        if payload:
            user_id = payload.get("sub")
            background_tasks.add_task(
                log_audit, user_id, AuditAction.LOGOUT, request
            )
    
    return {"message": "Logged out successfully"}

@auth_router.post("/password-reset")
async def request_password_reset(
    request: Request,
    data: PasswordReset
):
    """Request password reset"""
    db = get_database()
    user = await db.users.find_one({"email": data.email})
    
    if user:
        await log_audit(
            user.get("user_id"), 
            AuditAction.PASSWORD_RESET, 
            request,
            details={"email": data.email}
        )
    
    return {"message": "If your email exists, you will receive a password reset link"}

@auth_router.get("/me", response_model=UserResponse)
async def get_current_user_info(request: Request):
    """Get current authenticated user info"""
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
    
    return UserResponse(
        id=user.get("id", str(user.get("_id", ""))),
        user_id=user["user_id"],
        email=user["email"],
        full_name=user.get("full_name"),
        role=user["role"],
        subscription_status=user["subscription_status"],
        email_verified=user.get("email_verified", False),
        created_at=user["created_at"],
        last_login=user.get("last_login")
    )
