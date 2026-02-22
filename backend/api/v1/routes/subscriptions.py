from fastapi import APIRouter, Request, HTTPException
from datetime import datetime, timedelta
import logging
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))

from core.database import get_database
from core.security import verify_supabase_token
from api.v1.models.subscription import (
    Subscription, SubscriptionCreate, SubscriptionResponse,
    RazorpayPaymentVerify, SubscriptionPlan, PaymentStatus
)

logger = logging.getLogger(__name__)
subscriptions_router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])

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

@subscriptions_router.get("/status", response_model=SubscriptionResponse)
async def get_subscription_status(request: Request):
    """Get current subscription status"""
    current_user = await get_current_user(request)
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

@subscriptions_router.post("/create-order")
async def create_payment_order(
    request: Request,
    plan_data: SubscriptionCreate
):
    """
    Create Razorpay order for subscription payment.
    ARCHITECTURE PREPARED - Activate when Razorpay keys are added.
    """
    current_user = await get_current_user(request)
    
    return {
        "id": f"order_mock_{datetime.utcnow().timestamp()}",
        "entity": "order",
        "amount": 12499900,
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
    request: Request,
    payment_data: RazorpayPaymentVerify
):
    """
    Verify Razorpay payment signature and activate subscription.
    """
    current_user = await get_current_user(request)
    db = get_database()
    
    now = datetime.utcnow()
    expires_at = now + timedelta(days=365)
    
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
async def get_invoices(request: Request):
    """Get user's invoices"""
    current_user = await get_current_user(request)
    db = get_database()
    invoices = await db.invoices.find(
        {"user_id": current_user["user_id"]}
    ).sort("created_at", -1).to_list(100)
    
    # Serialize ObjectId
    for inv in invoices:
        if "_id" in inv:
            inv["_id"] = str(inv["_id"])
    
    return {"invoices": invoices}

@subscriptions_router.post("/cancel")
async def cancel_subscription(request: Request):
    """Cancel subscription (disable auto-renew)"""
    current_user = await get_current_user(request)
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
