"""
Stripe Webhook Handler
Processes payment events from Stripe
"""

import os
import logging
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Request, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase
from dotenv import load_dotenv

load_dotenv()

from core.database import get_database

logger = logging.getLogger(__name__)

webhook_router = APIRouter(tags=["Webhooks"])

STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "")

@webhook_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events"""
    
    try:
        body = await request.body()
        signature = request.headers.get("Stripe-Signature", "")
        
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
        
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        logger.info(f"Webhook received: {webhook_response.event_type} - {webhook_response.session_id}")
        
        # Get database
        from core.database import db_instance
        db = db_instance.db
        
        if webhook_response.event_type in ["checkout.session.completed", "payment_intent.succeeded"]:
            # Update transaction status
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {
                    "$set": {
                        "status": "completed",
                        "payment_status": webhook_response.payment_status,
                        "stripe_event_id": webhook_response.event_id,
                        "updated_at": datetime.now(timezone.utc)
                    }
                }
            )
            
            # Get transaction to upgrade user
            transaction = await db.payment_transactions.find_one(
                {"session_id": webhook_response.session_id},
                {"_id": 0}
            )
            
            if transaction and webhook_response.payment_status == "paid":
                # Upgrade user subscription
                user_id = webhook_response.metadata.get("user_id") or transaction.get("user_id")
                tier = webhook_response.metadata.get("tier") or transaction.get("tier", "pro")
                period = webhook_response.metadata.get("period") or transaction.get("period", "monthly")
                
                if user_id:
                    # Calculate expiry
                    if period == "yearly":
                        expires_at = datetime.now(timezone.utc) + timedelta(days=365)
                    else:
                        expires_at = datetime.now(timezone.utc) + timedelta(days=30)
                    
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
                    
                    await db.subscriptions.update_one(
                        {"user_id": user_id},
                        {
                            "$set": {
                                "tier": tier,
                                "period": period,
                                "status": "active",
                                "started_at": datetime.now(timezone.utc),
                                "expires_at": expires_at,
                                "transaction_id": transaction.get("transaction_id")
                            }
                        },
                        upsert=True
                    )
                    
                    logger.info(f"User {user_id} upgraded to {tier} via webhook")
        
        elif webhook_response.event_type == "checkout.session.expired":
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {
                    "$set": {
                        "status": "expired",
                        "payment_status": "expired",
                        "updated_at": datetime.now(timezone.utc)
                    }
                }
            )
        
        return {"status": "received", "event": webhook_response.event_type}
        
    except Exception as e:
        logger.error(f"Webhook processing error: {e}")
        # Return 200 to acknowledge receipt even on error
        return {"status": "error", "message": str(e)}
