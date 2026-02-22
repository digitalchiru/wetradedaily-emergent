"""
User Profile Routes
Profile management, settings, connected accounts, billing, and security
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from datetime import datetime, timedelta
import random
import uuid

from api.v1.models.user_profile import (
    TradingRules, TradingRulesUpdate,
    ConnectedAccount, AccountUpdate, AccountFinancials, AccountStatus,
    PrivacySettings, AppearanceSettings, NotificationSettings, ThemeMode,
    BillingPlan, UserSubscription, PlanType,
    ActiveSession, SecurityInfo, AuthMethod, DeviceType,
    UserProfile, ProfileUpdate, PasswordChange,
    UserSettings, OnboardingQuestion, OnboardingResponse
)

profile_router = APIRouter(prefix="/profile", tags=["User Profile"])


# ============== Mock Data Storage ==============
_user_profile = {
    "id": "user_demo_001",
    "email": "trader@wetradedaily.com",
    "username": "trader_pro",
    "display_name": "Pro Trader",
    "avatar_url": None,
    "bio": "Full-time forex trader specializing in Smart Money Concepts",
    "auth_method": "email",
    "created_at": (datetime.now() - timedelta(days=90)).isoformat(),
    "updated_at": datetime.now().isoformat()
}

_trading_rules = {
    "max_risk_per_trade": 2.0,
    "max_trades_per_day": 5,
    "max_daily_loss": 5.0,
    "max_losing_trades_per_day": 3,
    "risk_reward_ratio": 2.0,
    "trading_sessions": ["London", "NY"],
    "preferred_pairs": ["XAUUSD", "EURUSD"]
}

_privacy_settings = {
    "show_total_pnl": True,
    "show_win_rate": True,
    "show_balance": True,
    "show_equity": True,
    "show_monthly_return": True,
    "show_drawdown": True,
    "public_profile": False
}

_appearance_settings = {
    "theme": "dark",
    "compact_mode": False,
    "show_animations": True
}

_notification_settings = {
    "push_enabled": True,
    "trade_alerts": True,
    "community_alerts": True,
    "price_alerts": True,
    "daily_summary": True,
    "weekly_report": True,
    "marketing_emails": False
}

_subscription = {
    "plan_type": "free",
    "started_at": None,
    "expires_at": None,
    "is_active": False,
    "auto_renew": False
}

_connected_accounts = []

_active_sessions = [
    {
        "id": "sess_001",
        "device_type": "desktop",
        "device_name": "MacBook Pro",
        "browser": "Chrome 120",
        "ip_address": "192.168.1.xxx",
        "location": "Mumbai, India",
        "last_active": datetime.now().isoformat(),
        "is_current": True
    },
    {
        "id": "sess_002",
        "device_type": "mobile",
        "device_name": "iPhone 15 Pro",
        "browser": "Safari Mobile",
        "ip_address": "192.168.1.xxx",
        "location": "Mumbai, India",
        "last_active": (datetime.now() - timedelta(hours=2)).isoformat(),
        "is_current": False
    }
]


# ============== Onboarding Questions ==============
ONBOARDING_QUESTIONS = [
    {
        "id": "max_risk",
        "question": "What's your maximum risk per trade?",
        "type": "slider",
        "min_value": 0.5,
        "max_value": 5.0,
        "step": 0.5,
        "default_value": 2.0,
        "unit": "%",
        "description": "Professional traders typically risk 1-2% per trade"
    },
    {
        "id": "max_trades",
        "question": "How many trades do you take per day?",
        "type": "slider",
        "min_value": 1,
        "max_value": 20,
        "step": 1,
        "default_value": 5,
        "unit": "trades",
        "description": "Quality over quantity - fewer high-probability setups"
    },
    {
        "id": "max_daily_loss",
        "question": "What's your maximum daily loss limit?",
        "type": "slider",
        "min_value": 1,
        "max_value": 10,
        "step": 0.5,
        "default_value": 5.0,
        "unit": "%",
        "description": "Stop trading when you hit this threshold"
    },
    {
        "id": "max_losing_trades",
        "question": "After how many consecutive losses do you stop?",
        "type": "select",
        "options": [
            {"value": 2, "label": "2 losses"},
            {"value": 3, "label": "3 losses"},
            {"value": 4, "label": "4 losses"},
            {"value": 5, "label": "5 losses"}
        ],
        "default_value": 3,
        "description": "Prevents revenge trading and emotional decisions"
    },
    {
        "id": "risk_reward",
        "question": "What's your target Risk-to-Reward ratio?",
        "type": "select",
        "options": [
            {"value": 1.0, "label": "1:1"},
            {"value": 1.5, "label": "1:1.5"},
            {"value": 2.0, "label": "1:2"},
            {"value": 2.5, "label": "1:2.5"},
            {"value": 3.0, "label": "1:3"}
        ],
        "default_value": 2.0,
        "description": "Higher R:R means you can be profitable with lower win rate"
    },
    {
        "id": "trading_sessions",
        "question": "Which sessions do you prefer to trade?",
        "type": "multi-select",
        "options": [
            {"value": "Asia", "label": "Asia (Tokyo)"},
            {"value": "London", "label": "London"},
            {"value": "NY", "label": "New York"},
            {"value": "Overlap", "label": "London-NY Overlap"}
        ],
        "default_value": ["London", "NY"],
        "description": "Focus on high-liquidity sessions for better fills"
    },
    {
        "id": "preferred_pairs",
        "question": "What are your favorite trading pairs?",
        "type": "multi-select",
        "options": [
            {"value": "XAUUSD", "label": "Gold (XAUUSD)"},
            {"value": "EURUSD", "label": "EUR/USD"},
            {"value": "GBPUSD", "label": "GBP/USD"},
            {"value": "USDJPY", "label": "USD/JPY"},
            {"value": "BTCUSD", "label": "Bitcoin"},
            {"value": "US30", "label": "Dow Jones"}
        ],
        "default_value": ["XAUUSD", "EURUSD"],
        "description": "Master a few pairs rather than trading everything"
    }
]


# ============== Billing Plans ==============
BILLING_PLANS = [
    {
        "id": "pro_monthly",
        "name": "Pro Monthly",
        "price": 14.99,
        "currency": "USD",
        "period": "monthly",
        "features": [
            "Full Performance Lab access",
            "Unlimited trade journaling",
            "AI-powered insights",
            "Risk behavior detection",
            "All Strategy Vault access",
            "Priority support",
            "Community trade alerts"
        ],
        "is_popular": True
    },
    {
        "id": "pro_quarterly",
        "name": "Pro Quarterly",
        "price": 29.99,
        "currency": "USD",
        "period": "quarterly",
        "features": [
            "Everything in Pro Monthly",
            "Save 33% vs monthly",
            "Exclusive strategy templates",
            "1-on-1 onboarding call",
            "Early access to new features"
        ],
        "is_popular": False
    }
]


# ============== Profile Endpoints ==============

@profile_router.get("", response_model=UserProfile)
async def get_profile():
    """Get user profile"""
    return UserProfile(**_user_profile)


@profile_router.put("", response_model=UserProfile)
async def update_profile(update: ProfileUpdate):
    """Update user profile"""
    if update.username:
        _user_profile["username"] = update.username
    if update.display_name:
        _user_profile["display_name"] = update.display_name
    if update.avatar_url is not None:
        _user_profile["avatar_url"] = update.avatar_url
    if update.bio is not None:
        _user_profile["bio"] = update.bio
    _user_profile["updated_at"] = datetime.now().isoformat()
    return UserProfile(**_user_profile)


# ============== Trading Rules Endpoints ==============

@profile_router.get("/onboarding-questions")
async def get_onboarding_questions():
    """Get trading rules questionnaire"""
    return {"questions": ONBOARDING_QUESTIONS}


@profile_router.post("/onboarding")
async def submit_onboarding(responses: List[OnboardingResponse]):
    """Submit onboarding questionnaire responses"""
    global _trading_rules
    
    for response in responses:
        if response.question_id == "max_risk":
            _trading_rules["max_risk_per_trade"] = response.value
        elif response.question_id == "max_trades":
            _trading_rules["max_trades_per_day"] = response.value
        elif response.question_id == "max_daily_loss":
            _trading_rules["max_daily_loss"] = response.value
        elif response.question_id == "max_losing_trades":
            _trading_rules["max_losing_trades_per_day"] = response.value
        elif response.question_id == "risk_reward":
            _trading_rules["risk_reward_ratio"] = response.value
        elif response.question_id == "trading_sessions":
            _trading_rules["trading_sessions"] = response.value
        elif response.question_id == "preferred_pairs":
            _trading_rules["preferred_pairs"] = response.value
    
    return {"success": True, "message": "Trading rules saved", "rules": _trading_rules}


@profile_router.get("/trading-rules", response_model=TradingRules)
async def get_trading_rules():
    """Get user's trading rules"""
    return TradingRules(**_trading_rules)


@profile_router.put("/trading-rules", response_model=TradingRules)
async def update_trading_rules(update: TradingRulesUpdate):
    """Update trading rules"""
    if update.max_risk_per_trade is not None:
        _trading_rules["max_risk_per_trade"] = update.max_risk_per_trade
    if update.max_trades_per_day is not None:
        _trading_rules["max_trades_per_day"] = update.max_trades_per_day
    if update.max_daily_loss is not None:
        _trading_rules["max_daily_loss"] = update.max_daily_loss
    if update.max_losing_trades_per_day is not None:
        _trading_rules["max_losing_trades_per_day"] = update.max_losing_trades_per_day
    if update.risk_reward_ratio is not None:
        _trading_rules["risk_reward_ratio"] = update.risk_reward_ratio
    if update.trading_sessions is not None:
        _trading_rules["trading_sessions"] = update.trading_sessions
    if update.preferred_pairs is not None:
        _trading_rules["preferred_pairs"] = update.preferred_pairs
    return TradingRules(**_trading_rules)


# ============== Connected Accounts Endpoints ==============

@profile_router.get("/accounts")
async def get_connected_accounts():
    """Get all connected MT4/MT5 accounts"""
    return {"accounts": _connected_accounts}


@profile_router.post("/accounts")
async def add_connected_account(broker: str, account_id: str, platform: str = "MT5", account_type: str = "Real"):
    """Add a new connected account"""
    account = {
        "id": f"acc_{uuid.uuid4().hex[:8]}",
        "user_id": _user_profile["id"],
        "broker": broker,
        "account_id": account_id,
        "account_name": f"{broker} {account_type}",
        "platform": platform,
        "account_type": account_type,
        "status": "connected",
        "balance": round(random.uniform(5000, 50000), 2),
        "equity": round(random.uniform(5000, 50000), 2),
        "margin": round(random.uniform(100, 2000), 2),
        "free_margin": round(random.uniform(4000, 48000), 2),
        "margin_level": round(random.uniform(500, 2000), 2),
        "leverage": "1:100",
        "currency": "USD",
        "connected_at": datetime.now().isoformat(),
        "last_synced": datetime.now().isoformat(),
        "server": f"{broker}-Real"
    }
    _connected_accounts.append(account)
    return {"success": True, "account": account}


@profile_router.get("/accounts/{account_id}")
async def get_account_details(account_id: str):
    """Get specific account details"""
    account = next((a for a in _connected_accounts if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    return account


@profile_router.put("/accounts/{account_id}")
async def update_account(account_id: str, update: AccountUpdate):
    """Update account details (name only)"""
    account = next((a for a in _connected_accounts if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if update.account_name:
        account["account_name"] = update.account_name
    
    return {"success": True, "account": account}


@profile_router.get("/accounts/{account_id}/financials")
async def get_account_financials(account_id: str):
    """Get detailed financial info for an account"""
    account = next((a for a in _connected_accounts if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    return AccountFinancials(
        balance=account["balance"],
        equity=account["equity"],
        margin=account["margin"],
        free_margin=account["free_margin"],
        margin_level=account["margin_level"],
        leverage=account["leverage"],
        currency=account["currency"],
        profit_today=round(random.uniform(-200, 500), 2),
        profit_week=round(random.uniform(-500, 1500), 2),
        profit_month=round(random.uniform(-1000, 5000), 2),
        total_trades=random.randint(50, 200),
        open_positions=random.randint(0, 5)
    )


@profile_router.post("/accounts/{account_id}/disconnect")
async def disconnect_account(account_id: str):
    """Disconnect an account (not delete)"""
    account = next((a for a in _connected_accounts if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    account["status"] = "disconnected"
    return {"success": True, "message": "Account disconnected", "account": account}


@profile_router.post("/accounts/{account_id}/reconnect")
async def reconnect_account(account_id: str):
    """Reconnect a disconnected account"""
    account = next((a for a in _connected_accounts if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    account["status"] = "connected"
    account["last_synced"] = datetime.now().isoformat()
    return {"success": True, "message": "Account reconnected", "account": account}


# ============== Settings Endpoints ==============

@profile_router.get("/settings")
async def get_all_settings():
    """Get all user settings"""
    return UserSettings(
        trading_rules=TradingRules(**_trading_rules),
        privacy=PrivacySettings(**_privacy_settings),
        appearance=AppearanceSettings(**_appearance_settings),
        notifications=NotificationSettings(**_notification_settings),
        subscription=UserSubscription(**_subscription)
    )


@profile_router.get("/settings/privacy", response_model=PrivacySettings)
async def get_privacy_settings():
    """Get privacy settings"""
    return PrivacySettings(**_privacy_settings)


@profile_router.put("/settings/privacy", response_model=PrivacySettings)
async def update_privacy_settings(settings: PrivacySettings):
    """Update privacy settings"""
    _privacy_settings.update(settings.model_dump())
    return PrivacySettings(**_privacy_settings)


@profile_router.get("/settings/appearance", response_model=AppearanceSettings)
async def get_appearance_settings():
    """Get appearance settings"""
    return AppearanceSettings(**_appearance_settings)


@profile_router.put("/settings/appearance", response_model=AppearanceSettings)
async def update_appearance_settings(settings: AppearanceSettings):
    """Update appearance settings"""
    _appearance_settings.update(settings.model_dump())
    return AppearanceSettings(**_appearance_settings)


@profile_router.get("/settings/notifications", response_model=NotificationSettings)
async def get_notification_settings():
    """Get notification settings"""
    return NotificationSettings(**_notification_settings)


@profile_router.put("/settings/notifications", response_model=NotificationSettings)
async def update_notification_settings(settings: NotificationSettings):
    """Update notification settings"""
    _notification_settings.update(settings.model_dump())
    return NotificationSettings(**_notification_settings)


# ============== Billing Endpoints ==============

@profile_router.get("/billing/plans")
async def get_billing_plans():
    """Get available billing plans"""
    return {"plans": BILLING_PLANS}


@profile_router.get("/billing/subscription", response_model=UserSubscription)
async def get_subscription():
    """Get current subscription"""
    return UserSubscription(**_subscription)


@profile_router.post("/billing/subscribe/{plan_id}")
async def subscribe_to_plan(plan_id: str):
    """Subscribe to a plan (mock - no payment)"""
    plan = next((p for p in BILLING_PLANS if p["id"] == plan_id), None)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    
    now = datetime.now()
    if plan["period"] == "monthly":
        expires = now + timedelta(days=30)
    else:
        expires = now + timedelta(days=90)
    
    _subscription["plan_type"] = plan_id
    _subscription["started_at"] = now.isoformat()
    _subscription["expires_at"] = expires.isoformat()
    _subscription["is_active"] = True
    _subscription["auto_renew"] = True
    
    return {
        "success": True,
        "message": f"Subscribed to {plan['name']}",
        "subscription": _subscription,
        "redirect_url": None  # Would be payment URL in production
    }


# ============== Security Endpoints ==============

@profile_router.get("/security")
async def get_security_info():
    """Get security information"""
    return SecurityInfo(
        auth_method=AuthMethod(_user_profile["auth_method"]),
        email=_user_profile["email"],
        two_factor_enabled=False,
        last_password_change=(datetime.now() - timedelta(days=30)),
        active_sessions=[ActiveSession(**s) for s in _active_sessions]
    )


@profile_router.get("/security/sessions")
async def get_active_sessions():
    """Get all active sessions"""
    return {"sessions": _active_sessions}


@profile_router.delete("/security/sessions/{session_id}")
async def revoke_session(session_id: str):
    """Revoke/logout a specific session"""
    global _active_sessions
    session = next((s for s in _active_sessions if s["id"] == session_id), None)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if session["is_current"]:
        raise HTTPException(status_code=400, detail="Cannot revoke current session")
    
    _active_sessions = [s for s in _active_sessions if s["id"] != session_id]
    return {"success": True, "message": "Session revoked"}


@profile_router.post("/security/change-password")
async def change_password(data: PasswordChange):
    """Change password (only for email auth)"""
    if _user_profile["auth_method"] == "google":
        raise HTTPException(status_code=400, detail="Cannot change password for Google auth")
    
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    
    if len(data.new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    
    # In production, verify current password and hash new password
    return {"success": True, "message": "Password changed successfully"}


# ============== Push Notification Registration ==============

@profile_router.post("/notifications/register-push")
async def register_push_token(token: str, device_type: str = "web"):
    """Register push notification token"""
    # In production, store token in database
    return {
        "success": True,
        "message": "Push notifications enabled",
        "token_registered": True
    }


@profile_router.post("/notifications/test")
async def send_test_notification():
    """Send a test notification"""
    return {
        "success": True,
        "message": "Test notification sent",
        "notification": {
            "title": "WeTradeDaily",
            "body": "Push notifications are working!",
            "icon": "/logo.png"
        }
    }
