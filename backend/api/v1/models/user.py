from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Literal
from datetime import datetime
import uuid

class UserRole:
    ADMIN = "admin"
    PAID_USER = "paid_user"
    FREE_USER = "free_user"

class SubscriptionStatus:
    ACTIVE = "active"
    EXPIRED = "expired"
    TRIAL = "trial"
    BLOCKED = "blocked"

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserInDB(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str  # Supabase user ID
    role: str = UserRole.FREE_USER
    subscription_status: str = SubscriptionStatus.TRIAL
    email_verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None
    last_login_ip: Optional[str] = None
    login_count: int = 0
    device_info: Optional[dict] = None
    is_active: bool = True

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class UserResponse(BaseModel):
    id: str
    user_id: str
    email: EmailStr
    full_name: Optional[str] = None
    role: str
    subscription_status: str
    email_verified: bool
    created_at: datetime
    last_login: Optional[datetime] = None

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None

class PasswordReset(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)

class UserPreferences(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    theme: str = "dark"
    default_timeframe: str = "1H"
    favorite_symbols: List[str] = []
    notifications_enabled: bool = True
    email_notifications: bool = True
    trading_alerts: bool = True
    updated_at: datetime = Field(default_factory=datetime.utcnow)
