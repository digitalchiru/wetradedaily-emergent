from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
import uuid

class SubscriptionPlan:
    YEARLY = "yearly"
    LIFETIME = "lifetime"

class PaymentStatus:
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"

class Subscription(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    plan: str = SubscriptionPlan.YEARLY
    status: str = "trial"  # active, expired, trial, blocked
    amount: float = 124999.00  # ₹1,24,999
    currency: str = "INR"
    payment_id: Optional[str] = None  # Razorpay payment ID
    order_id: Optional[str] = None  # Razorpay order ID
    payment_status: str = PaymentStatus.PENDING
    trial_start: Optional[datetime] = None
    trial_end: Optional[datetime] = None
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    auto_renew: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    cancelled_at: Optional[datetime] = None
    cancellation_reason: Optional[str] = None

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class SubscriptionCreate(BaseModel):
    plan: str = SubscriptionPlan.YEARLY

class SubscriptionResponse(BaseModel):
    id: str
    user_id: str
    plan: str
    status: str
    amount: float
    currency: str
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    auto_renew: bool

# Razorpay Integration Models (Architecture Prepared)
class RazorpayOrderCreate(BaseModel):
    amount: int  # Amount in paise
    currency: str = "INR"
    receipt: str
    notes: Optional[dict] = None

class RazorpayPaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

class Invoice(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    subscription_id: str
    invoice_number: str
    amount: float
    currency: str = "INR"
    gst_amount: Optional[float] = None  # GST compliance
    total_amount: float
    status: str = "pending"  # pending, paid, cancelled
    payment_method: Optional[str] = None
    billing_address: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    paid_at: Optional[datetime] = None
