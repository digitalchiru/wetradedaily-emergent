from fastapi import APIRouter, Request, HTTPException, Depends
from datetime import datetime, timedelta
import logging

from ....core.database import get_database
from ..models.subscription import (
    Subscription, SubscriptionCreate, SubscriptionResponse,
    RazorpayOrderCreate, RazorpayPaymentVerify, Invoice,
    SubscriptionPlan, PaymentStatus
)
from ..middleware.auth import get_current_user

logger = logging.getLogger(__name__)
subscriptions_router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])

@subscriptions_router.get("/status", response_model=SubscriptionResponse)
async def get_subscription_status(current_user: dict = Depends(get_current_user)):
    """Get current subscription status"""
    db = get_database()
    subscription = await db.subscriptions.find_one({"user_id": current_user["user_id"]})
    
    if not subscription:
        raise HTTPException(status_code=404, detail="No subscription found")
    
    return SubscriptionResponse(
        id=subscription.get("id", str(subscription.get("_id", ""))),
        user_id=subscription["user_id"],
        plan=subscription.get("plan", SubscriptionPlan.YEARLY),
        status=subscription["status"],
        amount=subscription.get("amount", 124999.00),
        currency=subscription.get("currency", "INR"),
        starts_at=subscription.get("starts_at"),
        expires_at=subscription.get("expires_at") or subscription.get("trial_end"),
        auto_renew=subscription.get("auto_renew", False)
    )

# ============================================
# RAZORPAY INTEGRATION (ARCHITECTURE PREPARED)
# ============================================

@subscriptions_router.post("/create-order")
async def create_payment_order(
    plan_data: SubscriptionCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Create Razorpay order for subscription payment.
    
    IMPLEMENTATION NOTE:
    When Razorpay is integrated, this endpoint will:
    1. Create a Razorpay order
    2. Return order_id to frontend
    3. Frontend opens Razorpay checkout
    4. After payment, verify-payment endpoint is called
    
    Razorpay Integration Code (to be activated):
    
    ```python
    import razorpay
    from core.config import settings
    
    client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
    
    order_data = {
        'amount': 12499900,  # Amount in paise (₹1,24,999)
        'currency': 'INR',
        'receipt': f'order_{current_user["user_id"]}_{datetime.utcnow().timestamp()}',
        'notes': {
            'user_id': current_user['user_id'],
            'plan': plan_data.plan
        }
    }
    
    order = client.order.create(data=order_data)
    return order
    ```
    """
    # Mock response for architecture preparation
    return {
        "id": f"order_mock_{datetime.utcnow().timestamp()}",
        "entity": "order",
        "amount": 12499900,  # ₹1,24,999 in paise
        "amount_paid": 0,
        "amount_due": 12499900,
        "currency": "INR",
        "receipt": f"order_{current_user['user_id']}",
        "status": "created",
        "notes": {
            "user_id": current_user["user_id"],
            "plan": plan_data.plan
        },
        "message": "MOCK: Razorpay integration pending. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to activate."
    }

@subscriptions_router.post("/verify-payment")
async def verify_payment(
    payment_data: RazorpayPaymentVerify,
    current_user: dict = Depends(get_current_user)
):
    """
    Verify Razorpay payment signature and activate subscription.
    
    IMPLEMENTATION NOTE:
    When Razorpay is integrated:
    
    ```python
    import razorpay
    import hmac
    import hashlib
    
    # Verify signature
    generated_signature = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode(),
        f"{payment_data.razorpay_order_id}|{payment_data.razorpay_payment_id}".encode(),
        hashlib.sha256
    ).hexdigest()
    
    if generated_signature != payment_data.razorpay_signature:
        raise HTTPException(status_code=400, detail="Payment verification failed")
    
    # Activate subscription
    # Update user subscription_status to 'active'
    # Create invoice
    ```
    """
    db = get_database()
    
    # Mock: Activate subscription
    now = datetime.utcnow()
    expires_at = now + timedelta(days=365)  # 1 year subscription
    
    await db.subscriptions.update_one(
        {"user_id": current_user["user_id"]},
        {
            "$set": {
                "status": "active",
                "payment_id": payment_data.razorpay_payment_id,
                "order_id": payment_data.razorpay_order_id,
                "payment_status": PaymentStatus.COMPLETED,
                "starts_at": now,
                "expires_at": expires_at,
                "updated_at": now
            }
        },
        upsert=True
    )
    
    # Update user subscription status
    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": {"subscription_status": "active"}}
    )
    
    return {
        "success": True,
        "message": "Payment verified and subscription activated",
        "subscription": {
            "status": "active",
            "starts_at": now.isoformat(),
            "expires_at": expires_at.isoformat()
        },
        "note": "MOCK: Actual payment verification pending Razorpay integration"
    }

@subscriptions_router.get("/invoices")
async def get_invoices(current_user: dict = Depends(get_current_user)):
    """Get user's invoices"""
    db = get_database()
    invoices = await db.invoices.find(
        {"user_id": current_user["user_id"]}
    ).sort("created_at", -1).to_list(100)
    
    return {"invoices": invoices}

@subscriptions_router.post("/cancel")
async def cancel_subscription(current_user: dict = Depends(get_current_user)):
    """Cancel subscription (disable auto-renew)"""
    db = get_database()
    
    await db.subscriptions.update_one(
        {"user_id": current_user["user_id"]},
        {
            "$set": {
                "auto_renew": False,
                "cancelled_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return {"message": "Subscription auto-renewal cancelled. Access continues until expiry date."}
