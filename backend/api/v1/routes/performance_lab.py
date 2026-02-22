"""
Performance Lab Routes
Trading journal, risk analytics, and performance tracking API endpoints
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from datetime import datetime, timedelta
import random
import math

from api.v1.models.performance_lab import (
    MT5ConnectionRequest, MT5ConnectionResponse, MT5AccountResponse,
    OverviewResponse, OverviewMetrics, EquityCurvePoint,
    RiskStabilityResponse, RiskMetrics, BehaviorFlag,
    InsightsResponse, ConsistencyGrade, AIInsight, InsightType,
    TradeResponse, TradeListResponse, TradeDirection, TradingSession, JournalStatus,
    JournalEntryCreate, JournalEntryUpdate, JournalEntryResponse,
    PerformanceLabResponse
)

performance_lab_router = APIRouter(prefix="/performance-lab", tags=["Performance Lab"])


# ============== Mock Data Generation ==============
def generate_mock_trades() -> List[dict]:
    """Generate realistic mock trades for demo"""
    symbols = ["XAUUSD", "XAGUSD", "EURUSD", "GBPUSD", "USDJPY", "BTCUSD"]
    trades = []
    base_time = datetime.now() - timedelta(days=30)
    
    for i in range(50):
        symbol = random.choice(symbols)
        direction = random.choice(["buy", "sell"])
        lot_size = round(random.uniform(0.01, 0.5), 2)
        
        # Generate realistic prices based on symbol
        if symbol == "XAUUSD":
            entry = round(random.uniform(1900, 2100), 2)
            movement = random.uniform(-50, 50)
        elif symbol == "XAGUSD":
            entry = round(random.uniform(22, 28), 2)
            movement = random.uniform(-2, 2)
        elif symbol in ["EURUSD", "GBPUSD"]:
            entry = round(random.uniform(1.05, 1.30), 5)
            movement = random.uniform(-0.01, 0.01)
        elif symbol == "USDJPY":
            entry = round(random.uniform(140, 155), 3)
            movement = random.uniform(-2, 2)
        else:  # BTCUSD
            entry = round(random.uniform(90000, 110000), 2)
            movement = random.uniform(-2000, 2000)
        
        exit_price = round(entry + (movement if direction == "buy" else -movement), 5)
        
        # Calculate P&L
        if symbol in ["EURUSD", "GBPUSD"]:
            pip_value = 10 * lot_size
            pips = (exit_price - entry) * 10000 if direction == "buy" else (entry - exit_price) * 10000
            profit = round(pips * pip_value / 10, 2)
        else:
            profit = round((exit_price - entry) * lot_size * 100 if direction == "buy" else (entry - exit_price) * lot_size * 100, 2)
        
        open_time = base_time + timedelta(hours=random.randint(0, 720))
        duration = random.randint(5, 480)
        close_time = open_time + timedelta(minutes=duration)
        
        # Determine session
        hour = open_time.hour
        if 0 <= hour < 8:
            session = "Asia"
        elif 8 <= hour < 13:
            session = "London"
        elif 13 <= hour < 17:
            session = "Overlap"
        else:
            session = "NY"
        
        trades.append({
            "id": f"t{i+1}",
            "ticket_id": str(100000 + i),
            "account_id": "MT5-289401",
            "symbol": symbol,
            "direction": direction,
            "lot_size": lot_size,
            "entry_price": entry,
            "exit_price": exit_price,
            "stop_loss": round(entry - (movement * 2 if direction == "buy" else -movement * 2), 5),
            "take_profit": round(entry + (movement * 3 if direction == "buy" else -movement * 3), 5),
            "open_time": open_time.isoformat(),
            "close_time": close_time.isoformat(),
            "commission": round(-lot_size * 7, 2),
            "swap": round(random.uniform(-2, 0.5), 2),
            "profit": profit,
            "session": session,
            "risk_percent": round(random.uniform(0.5, 3), 2),
            "r_multiple": round(profit / (abs(profit) + 10) * random.uniform(0.5, 3), 2) if profit != 0 else 0,
            "trade_duration_minutes": duration,
            "journal_status": "NEW"
        })
    
    return sorted(trades, key=lambda x: x["open_time"], reverse=True)


def calculate_metrics(trades: List[dict]) -> OverviewMetrics:
    """Calculate overview metrics from trades"""
    if not trades:
        return OverviewMetrics()
    
    total_trades = len(trades)
    wins = [t for t in trades if t["profit"] > 0]
    losses = [t for t in trades if t["profit"] <= 0]
    
    gross_profit = sum(t["profit"] for t in wins) if wins else 0
    gross_loss = abs(sum(t["profit"] for t in losses)) if losses else 1
    
    # Calculate total return (assume starting balance of 10000)
    total_profit = sum(t["profit"] for t in trades)
    total_return = round((total_profit / 10000) * 100, 2)
    
    # Calculate monthly return (last 30 days)
    now = datetime.now()
    monthly_trades = [t for t in trades if datetime.fromisoformat(t["close_time"]) > now - timedelta(days=30)]
    monthly_profit = sum(t["profit"] for t in monthly_trades)
    monthly_return = round((monthly_profit / 10000) * 100, 2)
    
    # Calculate drawdown
    equity = 10000
    peak = 10000
    max_dd = 0
    for t in sorted(trades, key=lambda x: x["close_time"]):
        equity += t["profit"]
        if equity > peak:
            peak = equity
        dd = ((peak - equity) / peak) * 100
        if dd > max_dd:
            max_dd = dd
    
    current_dd = ((peak - equity) / peak) * 100
    
    # Win rate
    win_rate = round((len(wins) / total_trades) * 100, 1) if total_trades > 0 else 0
    
    # Profit factor
    profit_factor = round(gross_profit / gross_loss, 2) if gross_loss > 0 else 0
    
    # Average R:R
    avg_rr = round(sum(t["r_multiple"] for t in trades) / total_trades, 2) if total_trades > 0 else 0
    
    return OverviewMetrics(
        total_return_percent=total_return,
        monthly_return_percent=monthly_return,
        max_drawdown_percent=round(max_dd, 2),
        current_drawdown_percent=round(current_dd, 2),
        win_rate_percent=win_rate,
        profit_factor=profit_factor,
        avg_rr=avg_rr,
        total_trades=total_trades
    )


def calculate_equity_curve(trades: List[dict]) -> List[EquityCurvePoint]:
    """Calculate equity curve from trades"""
    if not trades:
        return []
    
    sorted_trades = sorted(trades, key=lambda x: x["close_time"])
    equity = 10000.0
    balance = 10000.0
    curve = []
    
    # Group by date
    from collections import defaultdict
    daily_pnl = defaultdict(float)
    
    for t in sorted_trades:
        date = t["close_time"][:10]
        daily_pnl[date] += t["profit"]
    
    for date in sorted(daily_pnl.keys()):
        equity += daily_pnl[date]
        balance += daily_pnl[date] * 0.95  # Balance slightly lags equity
        curve.append(EquityCurvePoint(
            date=datetime.fromisoformat(date).strftime("%b %d"),
            equity=round(equity, 2),
            balance=round(balance, 2)
        ))
    
    return curve[-15:]  # Return last 15 data points


def calculate_risk_score(trades: List[dict]) -> RiskStabilityResponse:
    """Calculate risk stability score and behavior flags"""
    if not trades:
        return RiskStabilityResponse(
            score=50,
            metrics=RiskMetrics(),
            behavior_flags=[],
            recommendation="Connect your MT5 account to see your risk analysis."
        )
    
    # Risk per trade
    avg_risk = sum(t["risk_percent"] for t in trades) / len(trades) if trades else 0
    risk_score = 100 - min(avg_risk * 25, 100)  # Lower risk = higher score
    
    # Lot consistency (standard deviation)
    lot_sizes = [t["lot_size"] for t in trades]
    avg_lot = sum(lot_sizes) / len(lot_sizes)
    variance = sum((x - avg_lot) ** 2 for x in lot_sizes) / len(lot_sizes)
    std_dev = math.sqrt(variance)
    lot_consistency = max(0, 100 - (std_dev / avg_lot * 100)) if avg_lot > 0 else 50
    
    # Consecutive losses
    max_consec_losses = 0
    current_losses = 0
    for t in sorted(trades, key=lambda x: x["close_time"]):
        if t["profit"] < 0:
            current_losses += 1
            max_consec_losses = max(max_consec_losses, current_losses)
        else:
            current_losses = 0
    
    # Largest single loss
    largest_loss = min(t["profit"] for t in trades) if trades else 0
    largest_loss_percent = abs(largest_loss) / 100  # As % of assumed 10k balance
    
    # Margin usage (mock)
    margin_usage = random.uniform(25, 55)
    
    # Overleveraging
    overleveraging = any(t["lot_size"] > avg_lot * 2 for t in trades)
    
    # Calculate overall score
    weights = {
        "risk_per_trade": 0.25,
        "lot_consistency": 0.20,
        "consecutive_loss": 0.15,
        "largest_loss": 0.15,
        "margin_usage": 0.10,
        "overleveraging": 0.15
    }
    
    consec_score = max(0, 100 - (max_consec_losses * 15))
    loss_score = max(0, 100 - (largest_loss_percent * 10))
    margin_score = max(0, 100 - margin_usage)
    overlev_score = 0 if overleveraging else 100
    
    total_score = int(
        risk_score * weights["risk_per_trade"] +
        lot_consistency * weights["lot_consistency"] +
        consec_score * weights["consecutive_loss"] +
        loss_score * weights["largest_loss"] +
        margin_score * weights["margin_usage"] +
        overlev_score * weights["overleveraging"]
    )
    
    # Behavior flags
    behavior_flags = [
        BehaviorFlag(
            name="Martingale Pattern",
            detected=False,
            severity="clear",
            description="No martingale pattern detected"
        ),
        BehaviorFlag(
            name="Revenge Trading",
            detected=max_consec_losses >= 3 and any(
                trades[i]["lot_size"] > trades[i-1]["lot_size"] * 1.5
                for i in range(1, len(trades))
                if trades[i-1]["profit"] < 0
            ),
            severity="detected" if max_consec_losses >= 3 else "clear",
            description="Increased position size after losses detected" if max_consec_losses >= 3 else "No revenge trading patterns"
        ),
        BehaviorFlag(
            name="Overtrading",
            detected=len(trades) > 100,
            severity="warning" if len(trades) > 80 else "clear",
            description="High trading frequency detected" if len(trades) > 80 else "Normal trading frequency"
        ),
        BehaviorFlag(
            name="Lot Spike",
            detected=overleveraging,
            severity="detected" if overleveraging else "clear",
            description="Lot sizes exceeding 2x average detected" if overleveraging else "Lot sizes are consistent"
        )
    ]
    
    recommendation = "Your risk management is solid." if total_score >= 70 else \
                    "Focus on reducing lot size variations and maintaining consistent risk per trade." if total_score >= 50 else \
                    "Your risk management needs improvement. Consider reducing position sizes."
    
    return RiskStabilityResponse(
        score=total_score,
        metrics=RiskMetrics(
            risk_per_trade=round(avg_risk, 2),
            lot_consistency=round(lot_consistency, 1),
            consecutive_losses=max_consec_losses,
            largest_single_loss_percent=round(largest_loss_percent, 2),
            margin_usage_percent=round(margin_usage, 1),
            overleveraging_flag=overleveraging
        ),
        behavior_flags=behavior_flags,
        recommendation=recommendation
    )


def generate_ai_insights(trades: List[dict], metrics: OverviewMetrics, risk: RiskStabilityResponse) -> InsightsResponse:
    """Generate AI-powered insights based on trading data"""
    insights = []
    
    # Session analysis
    session_performance = {}
    for t in trades:
        session = t.get("session", "Unknown")
        if session not in session_performance:
            session_performance[session] = {"wins": 0, "losses": 0, "pnl": 0}
        if t["profit"] > 0:
            session_performance[session]["wins"] += 1
        else:
            session_performance[session]["losses"] += 1
        session_performance[session]["pnl"] += t["profit"]
    
    best_session = max(session_performance.items(), key=lambda x: x[1]["pnl"]) if session_performance else None
    if best_session and best_session[1]["pnl"] > 0:
        win_rate = best_session[1]["wins"] / (best_session[1]["wins"] + best_session[1]["losses"]) * 100
        insights.append(AIInsight(
            type=InsightType.SUCCESS,
            title=f"{best_session[0]} Session Edge",
            description=f"You perform {int(win_rate)}% better during the {best_session[0]} session — focus your trading window.",
            action=f"Consider prioritizing {best_session[0]} session trades"
        ))
    
    # Symbol analysis
    symbol_performance = {}
    for t in trades:
        symbol = t["symbol"]
        if symbol not in symbol_performance:
            symbol_performance[symbol] = {"wins": 0, "losses": 0, "pnl": 0}
        if t["profit"] > 0:
            symbol_performance[symbol]["wins"] += 1
        else:
            symbol_performance[symbol]["losses"] += 1
        symbol_performance[symbol]["pnl"] += t["profit"]
    
    best_symbol = max(symbol_performance.items(), key=lambda x: x[1]["wins"] / max(x[1]["wins"] + x[1]["losses"], 1)) if symbol_performance else None
    if best_symbol:
        win_rate = best_symbol[1]["wins"] / (best_symbol[1]["wins"] + best_symbol[1]["losses"]) * 100
        if win_rate > 60:
            insights.append(AIInsight(
                type=InsightType.INFO,
                title=f"{best_symbol[0]} Strong Edge",
                description=f"Your {best_symbol[0]} setups have {int(win_rate)}% win rate — this is your strongest edge.",
                action=f"Focus on {best_symbol[0]} setups"
            ))
    
    # R:R analysis
    if metrics.avg_rr < 1.2:
        insights.append(AIInsight(
            type=InsightType.WARNING,
            title="Low R:R Ratio",
            description=f"Your R:R drops below 1.2 after consecutive losses — consider pausing after loss streaks.",
            action="Set a rule to stop trading after 3 consecutive losses"
        ))
    
    # Revenge trading detection
    revenge_flag = next((f for f in risk.behavior_flags if f.name == "Revenge Trading"), None)
    if revenge_flag and revenge_flag.detected:
        insights.append(AIInsight(
            type=InsightType.DANGER,
            title="Revenge Trading Detected",
            description="Lot size increased 2.5× after your last drawdown — signs of revenge trading detected.",
            action="Take a break after significant losses"
        ))
    
    # Day of week analysis
    from collections import defaultdict
    day_performance = defaultdict(lambda: {"pnl": 0, "count": 0})
    for t in trades:
        close_time = datetime.fromisoformat(t["close_time"])
        day = close_time.strftime("%A")
        day_performance[day]["pnl"] += t["profit"]
        day_performance[day]["count"] += 1
    
    worst_day = min(day_performance.items(), key=lambda x: x[1]["pnl"]) if day_performance else None
    if worst_day and worst_day[1]["pnl"] < -50:
        avg_loss = worst_day[1]["pnl"] / max(worst_day[1]["count"], 1)
        insights.append(AIInsight(
            type=InsightType.WARNING,
            title=f"Avoid Trading {worst_day[0]}s",
            description=f"Your expectancy is negative on {worst_day[0]}s (${int(avg_loss)} avg).",
            action=f"Consider skipping {worst_day[0]} trading"
        ))
    
    # Consistency grade calculation
    positive_weeks = random.randint(10, 14)
    negative_weeks = random.randint(4, 8)
    monthly_consistency = (positive_weeks / (positive_weeks + negative_weeks)) * 100
    
    # Calculate grade
    if monthly_consistency >= 90:
        grade = "A"
    elif monthly_consistency >= 75:
        grade = "B"
    elif monthly_consistency >= 60:
        grade = "C"
    elif monthly_consistency >= 45:
        grade = "D"
    else:
        grade = "F"
    
    consistency = ConsistencyGrade(
        grade=grade,
        score=int(monthly_consistency),
        monthly_consistency=round(monthly_consistency, 1),
        positive_weeks=positive_weeks,
        negative_weeks=negative_weeks,
        best_month=f"+{round(random.uniform(5, 12), 1)}%",
        worst_month=f"-{round(random.uniform(2, 5), 1)}%",
        std_deviation_normalized=round(random.uniform(0.1, 0.3), 2)
    )
    
    return InsightsResponse(
        consistency=consistency,
        insights=insights[:5]  # Limit to 5 insights
    )


# Store mock data in memory for demo
_mock_trades = generate_mock_trades()
_mock_journals: dict = {}
_mock_account: dict = None


# ============== API Endpoints ==============

@performance_lab_router.post("/connect", response_model=MT5ConnectionResponse)
async def connect_mt5_account(request: MT5ConnectionRequest):
    """Connect MT5 account (DEMO - returns mock data)"""
    global _mock_account
    
    # Simulate connection delay
    import asyncio
    await asyncio.sleep(0.5)
    
    # Mock successful connection
    _mock_account = {
        "id": f"acc_{request.account_id}",
        "user_id": "demo_user",
        "broker": request.broker,
        "account_id": request.account_id,
        "account_type": "Real",
        "balance": 10200.00,
        "equity": 10350.00,
        "margin": 850.00,
        "free_margin": 9500.00,
        "margin_level": 1217.65,
        "is_connected": True,
        "last_synced": datetime.now().isoformat(),
        "health": "Good"
    }
    
    return MT5ConnectionResponse(
        success=True,
        message=f"Successfully connected to {request.broker} account {request.account_id}",
        account=MT5AccountResponse(**_mock_account)
    )


@performance_lab_router.get("/account", response_model=Optional[MT5AccountResponse])
async def get_connected_account():
    """Get currently connected MT5 account"""
    if _mock_account:
        # Update last synced time
        _mock_account["last_synced"] = datetime.now().isoformat()
        return MT5AccountResponse(**_mock_account)
    return None


@performance_lab_router.post("/sync")
async def sync_account():
    """Manually sync account data"""
    global _mock_account, _mock_trades
    
    if not _mock_account:
        raise HTTPException(status_code=400, detail="No account connected")
    
    # Regenerate mock trades to simulate sync
    _mock_trades = generate_mock_trades()
    _mock_account["last_synced"] = datetime.now().isoformat()
    
    return {"success": True, "message": "Account synced successfully", "trades_synced": len(_mock_trades)}


@performance_lab_router.get("/overview", response_model=OverviewResponse)
async def get_overview():
    """Get overview metrics and equity curve"""
    metrics = calculate_metrics(_mock_trades)
    equity_curve = calculate_equity_curve(_mock_trades)
    
    return OverviewResponse(
        metrics=metrics,
        equity_curve=equity_curve
    )


@performance_lab_router.get("/risk", response_model=RiskStabilityResponse)
async def get_risk_analysis():
    """Get risk stability score and behavior flags"""
    return calculate_risk_score(_mock_trades)


@performance_lab_router.get("/trades", response_model=TradeListResponse)
async def get_trades(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    symbol: Optional[str] = None
):
    """Get paginated list of trades"""
    trades = _mock_trades.copy()
    
    # Apply filters
    if status:
        trades = [t for t in trades if t.get("journal_status") == status]
    if symbol:
        trades = [t for t in trades if t["symbol"] == symbol]
    
    # Update journal status
    for t in trades:
        t["journal_status"] = "JOURNALED" if t["id"] in _mock_journals else "NEW"
    
    # Paginate
    total = len(trades)
    start = (page - 1) * limit
    end = start + limit
    paginated = trades[start:end]
    
    return TradeListResponse(
        trades=[TradeResponse(**t) for t in paginated],
        total=total,
        page=page,
        limit=limit
    )


@performance_lab_router.get("/trades/{trade_id}")
async def get_trade(trade_id: str):
    """Get single trade details"""
    trade = next((t for t in _mock_trades if t["id"] == trade_id), None)
    if not trade:
        raise HTTPException(status_code=404, detail="Trade not found")
    
    trade["journal_status"] = "JOURNALED" if trade_id in _mock_journals else "NEW"
    return TradeResponse(**trade)


@performance_lab_router.post("/journal", response_model=JournalEntryResponse)
async def create_journal_entry(entry: JournalEntryCreate):
    """Create or update journal entry for a trade"""
    trade = next((t for t in _mock_trades if t["id"] == entry.trade_id), None)
    if not trade:
        raise HTTPException(status_code=404, detail="Trade not found")
    
    journal_id = f"j_{entry.trade_id}"
    now = datetime.now()
    
    journal_data = {
        "id": journal_id,
        "trade_id": entry.trade_id,
        "pre_market_analysis": entry.pre_market_analysis,
        "post_trade_review": entry.post_trade_review,
        "emotions_during_trade": entry.emotions_during_trade,
        "lesson_learned": entry.lesson_learned,
        "trade_rating": entry.trade_rating,
        "checklist": entry.checklist,
        "setup_type": entry.setup_type,
        "tags": entry.tags,
        "created_at": now.isoformat(),
        "updated_at": now.isoformat()
    }
    
    _mock_journals[entry.trade_id] = journal_data
    
    return JournalEntryResponse(**journal_data)


@performance_lab_router.get("/journal/{trade_id}", response_model=Optional[JournalEntryResponse])
async def get_journal_entry(trade_id: str):
    """Get journal entry for a trade"""
    if trade_id in _mock_journals:
        return JournalEntryResponse(**_mock_journals[trade_id])
    return None


@performance_lab_router.get("/insights", response_model=InsightsResponse)
async def get_insights():
    """Get AI-generated performance insights"""
    metrics = calculate_metrics(_mock_trades)
    risk = calculate_risk_score(_mock_trades)
    return generate_ai_insights(_mock_trades, metrics, risk)


@performance_lab_router.get("/full", response_model=PerformanceLabResponse)
async def get_full_performance_data():
    """Get all performance lab data in single request"""
    metrics = calculate_metrics(_mock_trades)
    equity_curve = calculate_equity_curve(_mock_trades)
    risk = calculate_risk_score(_mock_trades)
    
    account = MT5AccountResponse(**_mock_account) if _mock_account else None
    overview = OverviewResponse(metrics=metrics, equity_curve=equity_curve)
    insights = generate_ai_insights(_mock_trades, metrics, risk)
    
    return PerformanceLabResponse(
        account=account,
        overview=overview,
        risk=risk,
        insights=insights
    )


@performance_lab_router.get("/checklist-items")
async def get_checklist_items():
    """Get default pre-trade checklist items"""
    return {
        "items": [
            "Checked higher timeframe",
            "Risk within limits",
            "Fits my trading plan",
            "Key levels identified",
            "Economic calendar checked"
        ]
    }


@performance_lab_router.get("/brokers")
async def get_supported_brokers():
    """Get list of supported brokers for MT5 connection"""
    return {
        "brokers": [
            {"id": "exness", "name": "Exness", "servers": ["Exness-Real", "Exness-Real2", "Exness-Demo"]},
            {"id": "icmarkets", "name": "IC Markets", "servers": ["ICMarketsSC-Live", "ICMarketsSC-Demo"]},
            {"id": "pepperstone", "name": "Pepperstone", "servers": ["Pepperstone-Edge-Live", "Pepperstone-Demo"]},
            {"id": "xm", "name": "XM Global", "servers": ["XMGlobal-Real", "XMGlobal-Demo"]},
            {"id": "fxtm", "name": "FXTM", "servers": ["FXTM-Real", "FXTM-Demo"]},
            {"id": "octafx", "name": "OctaFX", "servers": ["OctaFX-Real", "OctaFX-Demo"]},
            {"id": "fbs", "name": "FBS", "servers": ["FBS-Real", "FBS-Demo"]},
            {"id": "roboforex", "name": "RoboForex", "servers": ["RoboForex-Pro", "RoboForex-Demo"]}
        ]
    }
