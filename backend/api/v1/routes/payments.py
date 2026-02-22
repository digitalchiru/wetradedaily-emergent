"""
Payment Routes - Stripe Integration for SaaS Subscriptions
Handles checkout sessions, payment status, and webhooks
"""

import os
import logging
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, HTTPException, Request, Depends
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorDatabase
from dotenv import load_dotenv

load_dotenv()

from core.database import get_database
from api.v1.routes.auth import require_auth, User

logger = logging.getLogger(__name__)

payments_router = APIRouter(prefix="/payments", tags=["Payments"])

# Stripe API Key from environment
STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "")

# Fixed subscription packages (prices defined server-side only)
SUBSCRIPTION_PACKAGES = {
    "pro_monthly": {
        "name": "Pro Monthly",
        "amount": 29.00,
        "currency": "usd",
        "period": "monthly",
        "tier": "pro",
        "features": [
            "Full SMC Analysis",
            "Unlimited Price Alerts",
            "Real-time WebSocket Data",
            "Priority Support"
        ]
    },
    "pro_yearly": {
        "name": "Pro Yearly",
        "amount": 290.00,  # ~2 months free
        "currency": "usd",
        "period": "yearly",
        "tier": "pro",
        "features": [
            "Full SMC Analysis",
            "Unlimited Price Alerts",
            "Real-time WebSocket Data",
            "Priority Support",
            "2 Months Free"
        ]
    },
    "enterprise_monthly": {
        "name": "Enterprise Monthly",
        "amount": 99.00,
        "currency": "usd",
        "period": "monthly",
        "tier": "enterprise",
        "features": [
            "Everything in Pro",
            "API Access",
            "White-label Options",
            "Dedicated Support",
            "Custom Integrations"
        ]
    }
}

# Request/Response Models
class CheckoutRequest(BaseModel):
    package_id: str = Field(..., description="Package ID to purchase")
    origin_url: str = Field(..., description="Frontend origin URL for redirects")

class CheckoutResponse(BaseModel):
    checkout_url: str
    session_id: str

class PaymentStatusResponse(BaseModel):
    status: str
    payment_status: str
    amount: float
    currency: str
    package_id: Optional[str] = None

# Endpoints

@payments_router.get("/packages")
async def get_packages():
    """Get available subscription packages"""
    return {
        "packages": [
            {
                "id": pkg_id,
                "name": pkg["name"],
                "amount": pkg["amount"],
                "currency": pkg["currency"],
                "period": pkg["period"],
                "tier": pkg["tier"],
                "features": pkg["features"]
            }
            for pkg_id, pkg in SUBSCRIPTION_PACKAGES.items()
        ]
    }

@payments_router.post("/checkout", response_model=CheckoutResponse)
async def create_checkout_session(
    request: CheckoutRequest,
    http_request: Request,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a Stripe checkout session for subscription"""
    
    # Validate package exists
    if request.package_id not in SUBSCRIPTION_PACKAGES:
        raise HTTPException(status_code=400, detail="Invalid package ID")
    
    package = SUBSCRIPTION_PACKAGES[request.package_id]
    
    # Build success and cancel URLs from frontend origin
    success_url = f"{request.origin_url}/profile?tab=billing&session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{request.origin_url}/profile?tab=billing&cancelled=true"
    
    try:
        # Import Stripe checkout from emergentintegrations
        from emergentintegrations.payments.stripe.checkout import (
            StripeCheckout, 
            CheckoutSessionRequest
        )
        
        # Initialize Stripe
        host_url = str(http_request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        
        stripe_checkout = StripeCheckout(
            api_key=STRIPE_API_KEY,
            webhook_url=webhook_url
        )
        
        # Create checkout session
        checkout_request = CheckoutSessionRequest(
            amount=package["amount"],
            currency=package["currency"],
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "user_id": user.user_id,
                "user_email": user.email,
                "package_id": request.package_id,
                "tier": package["tier"],
                "period": package["period"]
            }
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Create payment transaction record
        transaction = {
            "transaction_id": f"txn_{datetime.now(timezone.utc).timestamp()}",
            "session_id": session.session_id,
            "user_id": user.user_id,
            "user_email": user.email,
            "package_id": request.package_id,
            "amount": package["amount"],
            "currency": package["currency"],
            "tier": package["tier"],
            "period": package["period"],
            "payment_status": "pending",
            "status": "initiated",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        
        await db.payment_transactions.insert_one(transaction)
        logger.info(f"Created checkout session {session.session_id} for user {user.user_id}")
        
        return CheckoutResponse(
            checkout_url=session.url,
            session_id=session.session_id
        )
        
    except ImportError:
        logger.error("emergentintegrations not installed")
        raise HTTPException(status_code=500, detail="Payment service unavailable")
    except Exception as e:
        logger.error(f"Failed to create checkout session: {e}")
        raise HTTPException(status_code=500, detail="Failed to create checkout session")

@payments_router.get("/status/{session_id}", response_model=PaymentStatusResponse)
async def get_payment_status(
    session_id: str,
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get payment status for a checkout session"""
    
    # Find transaction in database
    transaction = await db.payment_transactions.find_one(
        {"session_id": session_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # If already processed, return cached status
    if transaction.get("payment_status") in ["paid", "completed"]:
        return PaymentStatusResponse(
            status=transaction["status"],
            payment_status=transaction["payment_status"],
            amount=transaction["amount"],
            currency=transaction["currency"],
            package_id=transaction.get("package_id")
        )
    
    try:
        # Poll Stripe for latest status
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
        checkout_status = await stripe_checkout.get_checkout_status(session_id)
        
        # Update transaction in database
        new_status = "completed" if checkout_status.payment_status == "paid" else checkout_status.status
        new_payment_status = checkout_status.payment_status
        
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {
                "$set": {
                    "status": new_status,
                    "payment_status": new_payment_status,
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )
        
        # If payment successful, upgrade user subscription
        if new_payment_status == "paid":
            await _upgrade_user_subscription(db, transaction)
        
        return PaymentStatusResponse(
            status=new_status,
            payment_status=new_payment_status,
            amount=transaction["amount"],
            currency=transaction["currency"],
            package_id=transaction.get("package_id")
        )
        
    except Exception as e:
        logger.error(f"Failed to check payment status: {e}")
        return PaymentStatusResponse(
            status=transaction["status"],
            payment_status=transaction["payment_status"],
            amount=transaction["amount"],
            currency=transaction["currency"],
            package_id=transaction.get("package_id")
        )

async def _upgrade_user_subscription(db: AsyncIOMotorDatabase, transaction: dict):
    """Upgrade user subscription after successful payment"""
    user_id = transaction["user_id"]
    tier = transaction.get("tier", "pro")
    period = transaction.get("period", "monthly")
    
    # Calculate expiry date
    from datetime import timedelta
    if period == "yearly":
        expires_at = datetime.now(timezone.utc) + timedelta(days=365)
    else:
        expires_at = datetime.now(timezone.utc) + timedelta(days=30)
    
    # Update user role and subscription
    await db.users.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "role": tier if tier in ["pro", "admin"] else "pro",
                "subscription_tier": tier,
                "subscription_status": "active",
                "subscription_expires_at": expires_at,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    # Create subscription record
    subscription = {
        "user_id": user_id,
        "tier": tier,
        "period": period,
        "status": "active",
        "started_at": datetime.now(timezone.utc),
        "expires_at": expires_at,
        "transaction_id": transaction.get("transaction_id"),
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.subscriptions.update_one(
        {"user_id": user_id},
        {"$set": subscription},
        upsert=True
    )
    
    logger.info(f"Upgraded user {user_id} to {tier} tier")

@payments_router.get("/subscription")
async def get_user_subscription(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get current user's subscription status"""
    
    subscription = await db.subscriptions.find_one(
        {"user_id": user.user_id},
        {"_id": 0}
    )
    
    if not subscription:
        return {
            "has_subscription": False,
            "tier": "free",
            "status": "inactive",
            "expires_at": None
        }
    
    # Check if subscription is expired
    expires_at = subscription.get("expires_at")
    is_active = True
    
    if expires_at:
        if isinstance(expires_at, str):
            expires_at = datetime.fromisoformat(expires_at.replace("Z", "+00:00"))
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        is_active = expires_at > datetime.now(timezone.utc)
    
    return {
        "has_subscription": is_active,
        "tier": subscription.get("tier", "free"),
        "status": "active" if is_active else "expired",
        "period": subscription.get("period"),
        "started_at": subscription.get("started_at"),
        "expires_at": subscription.get("expires_at")
    }

@payments_router.get("/history")
async def get_payment_history(
    user: User = Depends(require_auth),
    db: AsyncIOMotorDatabase = Depends(get_database),
    limit: int = 20
):
    """Get user's payment history"""
    
    transactions = await db.payment_transactions.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return {"transactions": transactions}
