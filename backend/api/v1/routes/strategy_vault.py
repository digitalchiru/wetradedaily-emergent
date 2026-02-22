"""
Strategy Vault API Routes
Handles strategies, access requests, licenses, and admin operations
"""

from fastapi import APIRouter, HTTPException, Query, Depends, UploadFile, File
from typing import List, Optional
from datetime import datetime, timedelta, timezone
import logging
import uuid
import secrets
from motor.motor_asyncio import AsyncIOMotorDatabase

from api.v1.models.strategy_vault import (
    Strategy, StrategyMetrics, RiskLevel,
    AccessRequest, AccessRequestCreate, AccessRequestResponse,
    License, LicenseStatus, LicenseDownloadResponse,
    VerificationStatus, AccountType,
    AdminApprovalRequest, AdminUploadFileRequest,
    StrategiesListResponse, LicensesListResponse, AccessRequestsListResponse
)
from core.database import get_database

logger = logging.getLogger(__name__)

strategy_vault_router = APIRouter(prefix="/strategy-vault", tags=["Strategy Vault"])


# ─── Strategy Data ────────────────────────────────────────────────────────────

STRATEGIES_DATA = [
    {
        "strategy_id": "liquidity-breakout-pro",
        "name": "Liquidity Breakout Pro",
        "strategy_type": "Liquidity Based",
        "market_focus": ["Forex", "Indices"],
        "timeframe": "M15 / H1",
        "win_rate_range": "62-68%",
        "risk_model": "Fixed % Risk Per Trade (User Configurable)",
        "risk_level": RiskLevel.MEDIUM,
        "max_drawdown_range": "4-6%",
        "min_capital": 50000,
        "min_capital_display": "₹50k",
        "execution_type": "Fully Automated",
        "description": "Identifies engineered liquidity sweeps followed by market structure shifts. Executes entries on confirmation of displacement and inefficiency.",
        "pairs": ["XAUUSD", "EURUSD", "GBPUSD"],
        "broker_conditions": "ECN with spread < 2 pips on Gold",
        "metrics": StrategyMetrics(
            return_30d=8.4, max_drawdown=4.2, win_rate=63, profit_factor=1.72,
            sharpe_ratio=1.38, avg_rr="1:1.8", trade_frequency="3-5 per week", max_consecutive_loss=4
        ),
        "logic_summary": "Identifies liquidity sweeps followed by structural continuation. Uses ATR-based volatility filter and time-session filter to avoid low-volume periods.",
        "version": "2.1.0"
    },
    {
        "strategy_id": "mean-reversion-alpha",
        "name": "Mean Reversion Alpha",
        "strategy_type": "Mean Reversion",
        "market_focus": ["Forex"],
        "timeframe": "H1 / H4",
        "win_rate_range": "68-74%",
        "risk_model": "Dynamic RR Model (1:1 – 1:1.5)",
        "risk_level": RiskLevel.LOW,
        "max_drawdown_range": "2-4%",
        "min_capital": 30000,
        "min_capital_display": "₹30k",
        "execution_type": "Semi-Automated",
        "description": "Targets overextended price movements and captures mean reversion opportunities. Designed for ranging market conditions with high probability entries.",
        "pairs": ["EURUSD", "USDJPY", "AUDUSD"],
        "broker_conditions": "Standard account, swap-free preferred",
        "metrics": StrategyMetrics(
            return_30d=5.1, max_drawdown=2.8, win_rate=71, profit_factor=2.1,
            sharpe_ratio=1.65, avg_rr="1:1.2", trade_frequency="2-3 per week", max_consecutive_loss=3
        ),
        "logic_summary": "Detects overextension from dynamic mean using Bollinger Band deviation and RSI divergence. Enters on exhaustion candles with tight stop management.",
        "version": "1.8.0"
    },
    {
        "strategy_id": "trend-momentum-x",
        "name": "Trend Momentum X",
        "strategy_type": "Trend Following",
        "market_focus": ["Gold", "Indices", "Forex"],
        "timeframe": "H4 / D1",
        "win_rate_range": "45-52%",
        "risk_model": "High RR Model (1:2.5 – 1:3.5)",
        "risk_level": RiskLevel.HIGH,
        "max_drawdown_range": "8-12%",
        "min_capital": 75000,
        "min_capital_display": "₹75k",
        "execution_type": "Fully Automated",
        "description": "Captures strong directional moves with momentum confirmation. Higher risk-reward ratio compensates for lower win rate in trending conditions.",
        "pairs": ["XAUUSD", "GBPJPY", "USDJPY", "US30"],
        "broker_conditions": "ECN, low commission, leverage 1:100+",
        "metrics": StrategyMetrics(
            return_30d=14.2, max_drawdown=8.5, win_rate=48, profit_factor=1.95,
            sharpe_ratio=1.12, avg_rr="1:2.8", trade_frequency="5-8 per week", max_consecutive_loss=6
        ),
        "logic_summary": "Captures momentum breakouts using multi-timeframe trend alignment. Entries triggered by volume-confirmed structure breaks with trailing stop logic.",
        "version": "3.0.0"
    },
    {
        "strategy_id": "session-scalper-v2",
        "name": "Session Scalper V2",
        "strategy_type": "Breakout Scalping",
        "market_focus": ["Forex", "Gold"],
        "timeframe": "M5 / M15",
        "win_rate_range": "55-62%",
        "risk_model": "Fixed RR (1:1.5)",
        "risk_level": RiskLevel.MEDIUM,
        "max_drawdown_range": "3-5%",
        "min_capital": 40000,
        "min_capital_display": "₹40k",
        "execution_type": "Fully Automated",
        "description": "Trades session-open breakouts with pre-market range detection. Optimized for London and NY session volatility spikes.",
        "pairs": ["XAUUSD", "EURUSD"],
        "broker_conditions": "ECN, ultra-low spread, fast execution",
        "metrics": StrategyMetrics(
            return_30d=6.8, max_drawdown=3.6, win_rate=58, profit_factor=1.54,
            sharpe_ratio=1.28, avg_rr="1:1.5", trade_frequency="8-12 per week", max_consecutive_loss=5
        ),
        "logic_summary": "Trades session-open breakouts with pre-market range detection. Filters entries using volume delta and institutional order flow zones.",
        "version": "2.4.0"
    },
    {
        "strategy_id": "smart-structure-engine",
        "name": "Smart Structure Engine",
        "strategy_type": "Liquidity Based",
        "market_focus": ["Forex"],
        "timeframe": "H1 / H4",
        "win_rate_range": "64-70%",
        "risk_model": "Conservative Risk (0.5% per trade)",
        "risk_level": RiskLevel.LOW,
        "max_drawdown_range": "2-3%",
        "min_capital": 25000,
        "min_capital_display": "₹25k",
        "execution_type": "Fully Automated",
        "description": "Maps market structure shifts using BOS and CHoCH patterns. Enters at order blocks with confluence from fair value gaps for high-probability setups.",
        "pairs": ["EURUSD", "GBPUSD", "USDCHF"],
        "broker_conditions": "Standard or ECN, any leverage",
        "metrics": StrategyMetrics(
            return_30d=4.6, max_drawdown=2.1, win_rate=67, profit_factor=2.35,
            sharpe_ratio=1.82, avg_rr="1:1.4", trade_frequency="2-4 per week", max_consecutive_loss=3
        ),
        "logic_summary": "Maps market structure shifts using break-of-structure (BOS) and change-of-character (CHoCH) patterns. Enters at order blocks with confluence from FVGs.",
        "version": "1.5.0"
    }
]


# ─── Helper Functions ─────────────────────────────────────────────────────────

def generate_request_id() -> str:
    return f"REQ-{uuid.uuid4().hex[:8].upper()}"

def generate_license_id() -> str:
    return f"LIC-{uuid.uuid4().hex[:8].upper()}"

def generate_download_token() -> str:
    return secrets.token_urlsafe(32)


# ─── Strategy Endpoints ───────────────────────────────────────────────────────

@strategy_vault_router.get("/strategies", response_model=StrategiesListResponse)
async def get_strategies():
    """Get all available strategies"""
    strategies = [Strategy(**s) for s in STRATEGIES_DATA]
    return StrategiesListResponse(
        strategies=strategies,
        total=len(strategies)
    )


@strategy_vault_router.get("/strategies/{strategy_id}")
async def get_strategy(strategy_id: str):
    """Get a single strategy by ID"""
    strategy_data = next((s for s in STRATEGIES_DATA if s["strategy_id"] == strategy_id), None)
    if not strategy_data:
        raise HTTPException(status_code=404, detail="Strategy not found")
    return Strategy(**strategy_data)


# ─── Access Request Endpoints ─────────────────────────────────────────────────

@strategy_vault_router.post("/request-access", response_model=AccessRequestResponse)
async def submit_access_request(
    request: AccessRequestCreate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Submit a request to access a strategy"""
    # Validate strategy exists
    strategy_data = next((s for s in STRATEGIES_DATA if s["strategy_id"] == request.strategy_id), None)
    if not strategy_data:
        raise HTTPException(status_code=404, detail="Strategy not found")
    
    if not request.confirmed:
        raise HTTPException(status_code=400, detail="You must confirm account ownership")
    
    # Check for existing pending request
    existing = await db.access_requests.find_one({
        "email": request.email,
        "strategy_id": request.strategy_id,
        "verification_status": VerificationStatus.PENDING.value
    })
    if existing:
        raise HTTPException(
            status_code=400, 
            detail="You already have a pending request for this strategy"
        )
    
    # Create access request
    now = datetime.now(timezone.utc)
    request_id = generate_request_id()
    
    access_request = AccessRequest(
        request_id=request_id,
        user_id=f"user_{uuid.uuid4().hex[:8]}",  # Demo: generate user ID
        strategy_id=request.strategy_id,
        strategy_name=strategy_data["name"],
        full_name=request.full_name,
        email=request.email,
        telegram_id=request.telegram_id,
        broker=request.broker,
        account_type=request.account_type,
        account_number=request.account_number,
        account_size=request.account_size,
        screenshot_url=request.screenshot_url,
        verification_status=VerificationStatus.PENDING,
        created_at=now
    )
    
    await db.access_requests.insert_one(access_request.model_dump())
    
    logger.info(f"Access request {request_id} created for {request.email} - {strategy_data['name']}")
    
    return AccessRequestResponse(
        success=True,
        message="Your access request has been submitted successfully. Our team will verify your account within 24 hours.",
        request_id=request_id
    )


@strategy_vault_router.get("/my-requests")
async def get_my_requests(
    email: str = Query(..., description="User email"),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all access requests for a user"""
    cursor = db.access_requests.find(
        {"email": email},
        {"_id": 0}
    ).sort("created_at", -1)
    
    requests = await cursor.to_list(length=50)
    return {
        "requests": requests,
        "total": len(requests)
    }


# ─── License Endpoints ────────────────────────────────────────────────────────

@strategy_vault_router.get("/my-licenses")
async def get_my_licenses(
    email: str = Query(..., description="User email"),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all licenses for a user"""
    cursor = db.licenses.find(
        {"user_email": email},
        {"_id": 0}
    ).sort("activated_at", -1)
    
    licenses = await cursor.to_list(length=50)
    
    # Update days remaining for each license
    now = datetime.now(timezone.utc)
    for lic in licenses:
        expires_at = lic.get("expires_at")
        if expires_at:
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at.replace('Z', '+00:00'))
            elif isinstance(expires_at, datetime) and expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            days_left = (expires_at - now).days
            lic["days_remaining"] = max(0, days_left)
            if days_left <= 0:
                lic["status"] = LicenseStatus.EXPIRED.value
    
    active_count = sum(1 for lic_item in licenses if lic_item.get("status") == LicenseStatus.ACTIVE.value)
    
    return LicensesListResponse(
        licenses=[License(**lic_item) for lic_item in licenses],
        total=len(licenses),
        active_count=active_count
    )


@strategy_vault_router.post("/licenses/{license_id}/download")
async def download_strategy_file(
    license_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Generate secure download link for a licensed strategy"""
    license_doc = await db.licenses.find_one({"license_id": license_id})
    
    if not license_doc:
        raise HTTPException(status_code=404, detail="License not found")
    
    if license_doc.get("status") != LicenseStatus.ACTIVE.value:
        raise HTTPException(status_code=403, detail="License is not active")
    
    if not license_doc.get("download_enabled"):
        raise HTTPException(status_code=403, detail="Download is disabled for this license")
    
    # Check expiry
    expires_at = license_doc.get("expires_at")
    if expires_at:
        if isinstance(expires_at, str):
            expires_at = datetime.fromisoformat(expires_at.replace('Z', '+00:00'))
        elif isinstance(expires_at, datetime) and expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if datetime.now(timezone.utc) > expires_at:
            raise HTTPException(status_code=403, detail="License has expired")
    
    # Update download count
    now = datetime.now(timezone.utc)
    await db.licenses.update_one(
        {"license_id": license_id},
        {
            "$inc": {"download_count": 1},
            "$set": {"last_download_at": now}
        }
    )
    
    # Generate secure download token (in production, this would be a signed URL)
    download_token = generate_download_token()
    
    # Store download token temporarily (expires in 5 minutes)
    await db.download_tokens.insert_one({
        "token": download_token,
        "license_id": license_id,
        "strategy_id": license_doc.get("strategy_id"),
        "created_at": now,
        "expires_at": now + timedelta(minutes=5)
    })
    
    return LicenseDownloadResponse(
        success=True,
        download_url=f"/api/v1/strategy-vault/download/{download_token}",
        expires_in_seconds=300,
        message="Download link generated. Link expires in 5 minutes."
    )


# ─── Admin Endpoints ──────────────────────────────────────────────────────────

@strategy_vault_router.get("/admin/requests")
async def admin_get_requests(
    status: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """[Admin] Get all access requests"""
    query = {}
    if status:
        query["verification_status"] = status
    
    cursor = db.access_requests.find(query, {"_id": 0}).sort("created_at", -1)
    requests = await cursor.to_list(length=100)
    
    pending_count = sum(1 for r in requests if r.get("verification_status") == VerificationStatus.PENDING.value)
    
    return AccessRequestsListResponse(
        requests=[AccessRequest(**r) for r in requests],
        total=len(requests),
        pending_count=pending_count
    )


@strategy_vault_router.post("/admin/approve")
async def admin_approve_request(
    approval: AdminApprovalRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """[Admin] Approve or reject an access request"""
    request_doc = await db.access_requests.find_one({"request_id": approval.request_id})
    
    if not request_doc:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if request_doc.get("verification_status") != VerificationStatus.PENDING.value:
        raise HTTPException(status_code=400, detail="Request has already been processed")
    
    now = datetime.now(timezone.utc)
    
    if approval.approve:
        # Create license
        license_id = generate_license_id()
        expires_at = now + timedelta(days=approval.license_days)
        
        # Get strategy info
        strategy_data = next(
            (s for s in STRATEGIES_DATA if s["strategy_id"] == request_doc.get("strategy_id")), 
            None
        )
        
        license_doc = {
            "license_id": license_id,
            "user_id": request_doc.get("user_id"),
            "user_email": request_doc.get("email"),
            "strategy_id": request_doc.get("strategy_id"),
            "strategy_name": request_doc.get("strategy_name"),
            "account_number": request_doc.get("account_number"),
            "broker": request_doc.get("broker"),
            "status": LicenseStatus.ACTIVE.value,
            "activated_at": now,
            "expires_at": expires_at,
            "days_remaining": approval.license_days,
            "download_enabled": True,
            "download_count": 0,
            "version": strategy_data.get("version", "1.0.0") if strategy_data else "1.0.0"
        }
        
        await db.licenses.insert_one(license_doc)
        
        # Update request status
        await db.access_requests.update_one(
            {"request_id": approval.request_id},
            {
                "$set": {
                    "verification_status": VerificationStatus.APPROVED.value,
                    "admin_notes": approval.admin_notes,
                    "reviewed_at": now
                }
            }
        )
        
        return {
            "success": True,
            "message": f"Request approved. License {license_id} created.",
            "license_id": license_id
        }
    else:
        # Reject request
        await db.access_requests.update_one(
            {"request_id": approval.request_id},
            {
                "$set": {
                    "verification_status": VerificationStatus.REJECTED.value,
                    "admin_notes": approval.admin_notes,
                    "reviewed_at": now
                }
            }
        )
        
        return {
            "success": True,
            "message": "Request rejected."
        }


@strategy_vault_router.post("/admin/revoke-license/{license_id}")
async def admin_revoke_license(
    license_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """[Admin] Revoke a license"""
    result = await db.licenses.update_one(
        {"license_id": license_id},
        {
            "$set": {
                "status": LicenseStatus.REVOKED.value,
                "download_enabled": False
            }
        }
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="License not found")
    
    return {"success": True, "message": "License revoked successfully"}


@strategy_vault_router.get("/stats")
async def get_vault_stats(db: AsyncIOMotorDatabase = Depends(get_database)):
    """Get strategy vault statistics"""
    strategies_count = len(STRATEGIES_DATA)
    
    # Calculate average win rate
    avg_win_rate = sum(s["metrics"].win_rate for s in STRATEGIES_DATA) / strategies_count
    
    # Get license stats
    active_licenses = await db.licenses.count_documents({"status": LicenseStatus.ACTIVE.value})
    pending_requests = await db.access_requests.count_documents({"verification_status": VerificationStatus.PENDING.value})
    
    return {
        "strategies_count": strategies_count,
        "avg_win_rate": round(avg_win_rate),
        "ib_verified_percent": 100,
        "license_days": 15,
        "active_licenses": active_licenses,
        "pending_requests": pending_requests
    }
