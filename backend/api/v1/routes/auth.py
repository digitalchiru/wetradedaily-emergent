"""
Authentication System with Google OAuth
Secure session management, role-based access, device tracking
"""

from fastapi import APIRouter, HTTPException, Request, Response, Depends, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timezone, timedelta
import uuid
import httpx
import pyotp
import qrcode
import io
import base64
from motor.motor_asyncio import AsyncIOMotorDatabase

from core.database import get_database

auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

# ─── Models ────────────────────────────────────────────────────────────────────

class UserRole:
    USER = "user"
    PRO = "pro"
    ADMIN = "admin"

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = UserRole.USER
    subscription_tier: str = "free"
    created_at: datetime
    last_login: Optional[datetime] = None
    two_factor_enabled: bool = False
    two_factor_secret: Optional[str] = None

class Session(BaseModel):
    session_id: str
    user_id: str
    session_token: str
    device_info: dict
    ip_address: str
    expires_at: datetime
    created_at: datetime
    is_active: bool = True

class DeviceInfo(BaseModel):
    device_type: str = "unknown"
    device_name: str = "Unknown Device"
    browser: str = "Unknown"
    os: str = "Unknown"
    ip_address: str = ""
    location: str = "Unknown"

class LoginResponse(BaseModel):
    success: bool
    user: Optional[User] = None
    message: str
    requires_2fa: bool = False

class TwoFactorSetupResponse(BaseModel):
    secret: str
    qr_code: str  # Base64 encoded QR code image
    backup_codes: List[str]

# ─── Helper Functions ────────────────────────────────────────────────────────

def generate_user_id() -> str:
    return f"user_{uuid.uuid4().hex[:12]}"

def generate_session_token() -> str:
    return f"sess_{uuid.uuid4().hex}"

def generate_backup_codes(count: int = 10) -> List[str]:
    return [uuid.uuid4().hex[:8].upper() for _ in range(count)]

def parse_device_info(request: Request) -> DeviceInfo:
    """Extract device information from request headers"""
    user_agent = request.headers.get("user-agent", "")
    
    # Parse user agent
    device_type = "desktop"
    if "Mobile" in user_agent or "Android" in user_agent:
        device_type = "mobile"
    elif "Tablet" in user_agent or "iPad" in user_agent:
        device_type = "tablet"
    
    browser = "Unknown"
    if "Chrome" in user_agent:
        browser = "Chrome"
    elif "Firefox" in user_agent:
        browser = "Firefox"
    elif "Safari" in user_agent:
        browser = "Safari"
    elif "Edge" in user_agent:
        browser = "Edge"
    
    os_name = "Unknown"
    if "Windows" in user_agent:
        os_name = "Windows"
    elif "Mac" in user_agent:
        os_name = "macOS"
    elif "Linux" in user_agent:
        os_name = "Linux"
    elif "Android" in user_agent:
        os_name = "Android"
    elif "iOS" in user_agent or "iPhone" in user_agent:
        os_name = "iOS"
    
    # Get IP address
    ip_address = request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown")
    if "," in ip_address:
        ip_address = ip_address.split(",")[0].strip()
    
    return DeviceInfo(
        device_type=device_type,
        device_name=f"{browser} on {os_name}",
        browser=browser,
        os=os_name,
        ip_address=ip_address,
        location="Unknown"  # Would need GeoIP service
    )

async def get_current_user(
    request: Request,
    authorization: Optional[str] = Header(None, alias="Authorization"),
    db: AsyncIOMotorDatabase = Depends(get_database)
) -> Optional[User]:
    """Get current authenticated user from session token"""
    
    # Try cookie first, then header
    session_token = request.cookies.get("session_token")
    
    if not session_token and authorization:
        if authorization.startswith("Bearer "):
            session_token = authorization[7:]
    
    if not session_token:
        return None
    
    # Find session
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token, "is_active": True},
        {"_id": 0}
    )
    
    if not session_doc:
        return None
    
    # Check expiry
    expires_at = session_doc.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    # Get user
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_auth(
    user: Optional[User] = Depends(get_current_user)
) -> User:
    """Require authenticated user"""
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user

async def require_pro(
    user: User = Depends(require_auth)
) -> User:
    """Require pro subscription"""
    if user.role not in [UserRole.PRO, UserRole.ADMIN] and user.subscription_tier not in ["pro", "enterprise"]:
        raise HTTPException(status_code=403, detail="Pro subscription required")
    return user

async def require_admin(
    user: User = Depends(require_auth)
) -> User:
    """Require admin role"""
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ─── Endpoints ─────────────────────────────────────────────────────────────────

@auth_router.post("/session")
async def exchange_session(
    request: Request,
    response: Response,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Exchange Emergent Auth session_id for session_token
    Called by frontend after Google OAuth redirect
    """
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth to get user data
    async with httpx.AsyncClient() as client:
        try:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id},
                timeout=10.0
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session_id")
            
            auth_data = auth_response.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=503, detail="Authentication service unavailable")
    
    email = auth_data.get("email")
    name = auth_data.get("name")
    picture = auth_data.get("picture")
    
    if not email:
        raise HTTPException(status_code=400, detail="Email not provided by auth service")
    
    # Find or create user
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update last login
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "last_login": datetime.now(timezone.utc),
                "name": name,
                "picture": picture
            }}
        )
        user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    else:
        # Create new user
        user_id = generate_user_id()
        user_doc = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "role": UserRole.USER,
            "subscription_tier": "free",
            "created_at": datetime.now(timezone.utc),
            "last_login": datetime.now(timezone.utc),
            "two_factor_enabled": False,
            "two_factor_secret": None
        }
        await db.users.insert_one(user_doc)
        if "_id" in user_doc:
            del user_doc["_id"]
    
    # Check if 2FA is enabled
    if user_doc.get("two_factor_enabled"):
        # Return partial response - require 2FA verification
        return JSONResponse(content={
            "success": True,
            "requires_2fa": True,
            "user_id": user_id,
            "message": "2FA verification required"
        })
    
    # Create session
    device_info = parse_device_info(request)
    session_token = generate_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session_doc = {
        "session_id": f"session_{uuid.uuid4().hex[:8]}",
        "user_id": user_id,
        "session_token": session_token,
        "device_info": device_info.model_dump(),
        "ip_address": device_info.ip_address,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc),
        "is_active": True
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Log activity
    await db.activity_logs.insert_one({
        "user_id": user_id,
        "action": "login",
        "details": {"method": "google_oauth", "device": device_info.device_name},
        "ip_address": device_info.ip_address,
        "created_at": datetime.now(timezone.utc)
    })
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60  # 7 days
    )
    
    # Remove sensitive fields
    if "two_factor_secret" in user_doc:
        del user_doc["two_factor_secret"]
    
    return {
        "success": True,
        "requires_2fa": False,
        "user": user_doc,
        "message": "Authentication successful"
    }

@auth_router.get("/me")
async def get_current_user_info(
    user: User = Depends(require_auth)
):
    """Get current authenticated user info"""
    user_dict = user.model_dump()
    # Remove sensitive fields
    if "two_factor_secret" in user_dict:
        del user_dict["two_factor_secret"]
    return user_dict

@auth_router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Logout current session"""
    session_token = request.cookies.get("session_token")
    
    if session_token:
        # Deactivate session
        await db.user_sessions.update_one(
            {"session_token": session_token},
            {"$set": {"is_active": False}}
        )
    
    # Clear cookie
    response.delete_cookie(key="session_token", path="/")
    
    return {"success": True, "message": "Logged out successfully"}

@auth_router.post("/logout-all")
async def logout_all_devices(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Logout from all devices"""
    result = await db.user_sessions.update_many(
        {"user_id": user.user_id, "is_active": True},
        {"$set": {"is_active": False}}
    )
    
    return {
        "success": True,
        "message": f"Logged out from {result.modified_count} devices"
    }

# ─── Two-Factor Authentication ─────────────────────────────────────────────────

@auth_router.post("/2fa/setup")
async def setup_2fa(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
) -> TwoFactorSetupResponse:
    """Setup two-factor authentication"""
    
    if user.two_factor_enabled:
        raise HTTPException(status_code=400, detail="2FA already enabled")
    
    # Generate secret
    secret = pyotp.random_base32()
    
    # Generate QR code
    totp = pyotp.TOTP(secret)
    provisioning_uri = totp.provisioning_uri(
        name=user.email,
        issuer_name="WeTradeDaily"
    )
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    qr_base64 = base64.b64encode(buffer.getvalue()).decode()
    
    # Generate backup codes
    backup_codes = generate_backup_codes()
    
    # Store temporarily (user must verify before enabling)
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {
            "two_factor_secret_pending": secret,
            "two_factor_backup_codes_pending": backup_codes
        }}
    )
    
    return TwoFactorSetupResponse(
        secret=secret,
        qr_code=f"data:image/png;base64,{qr_base64}",
        backup_codes=backup_codes
    )

@auth_router.post("/2fa/verify-setup")
async def verify_2fa_setup(
    request: Request,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Verify 2FA setup with TOTP code"""
    body = await request.json()
    code = body.get("code")
    
    if not code:
        raise HTTPException(status_code=400, detail="Verification code required")
    
    # Get pending secret
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    secret = user_doc.get("two_factor_secret_pending")
    
    if not secret:
        raise HTTPException(status_code=400, detail="No pending 2FA setup")
    
    # Verify code
    totp = pyotp.TOTP(secret)
    if not totp.verify(code):
        raise HTTPException(status_code=400, detail="Invalid verification code")
    
    # Enable 2FA
    await db.users.update_one(
        {"user_id": user.user_id},
        {
            "$set": {
                "two_factor_enabled": True,
                "two_factor_secret": secret,
                "two_factor_backup_codes": user_doc.get("two_factor_backup_codes_pending", [])
            },
            "$unset": {
                "two_factor_secret_pending": "",
                "two_factor_backup_codes_pending": ""
            }
        }
    )
    
    return {"success": True, "message": "2FA enabled successfully"}

@auth_router.post("/2fa/verify")
async def verify_2fa_login(
    request: Request,
    response: Response,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Verify 2FA code during login"""
    body = await request.json()
    user_id = body.get("user_id")
    code = body.get("code")
    
    if not user_id or not code:
        raise HTTPException(status_code=400, detail="user_id and code required")
    
    # Get user
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    secret = user_doc.get("two_factor_secret")
    backup_codes = user_doc.get("two_factor_backup_codes", [])
    
    # Check TOTP or backup code
    totp = pyotp.TOTP(secret)
    is_valid = totp.verify(code)
    
    if not is_valid and code.upper() in backup_codes:
        # Use backup code (one-time)
        is_valid = True
        backup_codes.remove(code.upper())
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"two_factor_backup_codes": backup_codes}}
        )
    
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid verification code")
    
    # Create session
    device_info = parse_device_info(request)
    session_token = generate_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session_doc = {
        "session_id": f"session_{uuid.uuid4().hex[:8]}",
        "user_id": user_id,
        "session_token": session_token,
        "device_info": device_info.model_dump(),
        "ip_address": device_info.ip_address,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc),
        "is_active": True
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    # Remove sensitive fields
    if "two_factor_secret" in user_doc:
        del user_doc["two_factor_secret"]
    if "two_factor_backup_codes" in user_doc:
        del user_doc["two_factor_backup_codes"]
    
    return {
        "success": True,
        "user": user_doc,
        "message": "2FA verification successful"
    }

@auth_router.post("/2fa/disable")
async def disable_2fa(
    request: Request,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Disable two-factor authentication"""
    body = await request.json()
    code = body.get("code")
    
    if not code:
        raise HTTPException(status_code=400, detail="Verification code required")
    
    if not user.two_factor_enabled:
        raise HTTPException(status_code=400, detail="2FA not enabled")
    
    # Get secret and verify
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    secret = user_doc.get("two_factor_secret")
    
    totp = pyotp.TOTP(secret)
    if not totp.verify(code):
        raise HTTPException(status_code=400, detail="Invalid verification code")
    
    # Disable 2FA
    await db.users.update_one(
        {"user_id": user.user_id},
        {
            "$set": {
                "two_factor_enabled": False
            },
            "$unset": {
                "two_factor_secret": "",
                "two_factor_backup_codes": ""
            }
        }
    )
    
    return {"success": True, "message": "2FA disabled successfully"}

# ─── Session Management ────────────────────────────────────────────────────────

@auth_router.get("/sessions")
async def get_active_sessions(
    request: Request,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all active sessions for current user"""
    current_token = request.cookies.get("session_token")
    
    sessions = await db.user_sessions.find(
        {"user_id": user.user_id, "is_active": True},
        {"_id": 0, "session_token": 0}  # Don't expose tokens
    ).to_list(50)
    
    # Mark current session
    for session in sessions:
        # We can't directly compare tokens, so use session_id
        session["is_current"] = False
    
    # Find current session by token
    if current_token:
        current_session = await db.user_sessions.find_one(
            {"session_token": current_token},
            {"_id": 0, "session_id": 1}
        )
        if current_session:
            for session in sessions:
                if session.get("session_id") == current_session.get("session_id"):
                    session["is_current"] = True
                    break
    
    return {"sessions": sessions}

@auth_router.delete("/sessions/{session_id}")
async def revoke_session(
    session_id: str,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Revoke a specific session"""
    result = await db.user_sessions.update_one(
        {"session_id": session_id, "user_id": user.user_id},
        {"$set": {"is_active": False}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return {"success": True, "message": "Session revoked"}

# ─── Activity Logs ─────────────────────────────────────────────────────────────

@auth_router.get("/activity")
async def get_activity_log(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database),
    limit: int = 50
):
    """Get user activity log"""
    activities = await db.activity_logs.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return {"activities": activities}
