"""
User Accounts API Routes
Handles linking MT5 accounts, storing data, and fetching trading history
"""

from fastapi import APIRouter, HTTPException, Query, Depends
from typing import List, Optional
from datetime import datetime, date, timedelta, timezone
import logging
import random
from motor.motor_asyncio import AsyncIOMotorDatabase

from api.v1.models.user_accounts import (
    LinkedAccount, UserAccountsProfile, DailyTradingData,
    TradeRecord, TradingActivityStats, BehaviorSnapshot,
    DateRangeFilter, AccountDataResponse
)
from core.database import get_database

logger = logging.getLogger(__name__)

user_accounts_router = APIRouter(prefix="/user-accounts", tags=["User Accounts"])


# ─── Database Operations ──────────────────────────────────────────────────────

async def get_user_profile(db: AsyncIOMotorDatabase, user_id: str) -> Optional[UserAccountsProfile]:
    """Get user's account profile from database"""
    doc = await db.user_accounts.find_one({"user_id": user_id}, {"_id": 0})
    if doc:
        return UserAccountsProfile(**doc)
    return None


async def create_user_profile(db: AsyncIOMotorDatabase, user_id: str) -> UserAccountsProfile:
    """Create new user profile"""
    now = datetime.now(timezone.utc)
    profile = UserAccountsProfile(
        user_id=user_id,
        accounts=[],
        created_at=now,
        updated_at=now
    )
    await db.user_accounts.insert_one(profile.model_dump())
    return profile


async def add_account_to_profile(
    db: AsyncIOMotorDatabase, 
    user_id: str, 
    account: LinkedAccount
) -> UserAccountsProfile:
    """Add linked account to user profile"""
    now = datetime.now(timezone.utc)
    
    result = await db.user_accounts.update_one(
        {"user_id": user_id},
        {
            "$push": {"accounts": account.model_dump()},
            "$set": {"updated_at": now}
        }
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User profile not found")
    
    return await get_user_profile(db, user_id)


# ─── Mock Data Generators ─────────────────────────────────────────────────────

def generate_daily_data(start_date: date, end_date: date) -> List[DailyTradingData]:
    """Generate mock daily trading data"""
    daily_data = []
    current = start_date
    
    while current <= end_date:
        # Skip weekends
        if current.weekday() < 5:
            trades = random.randint(0, 8)
            if trades > 0:
                wins = random.randint(0, trades)
                losses = trades - wins
                
                gross_profit = sum(random.uniform(15, 150) for _ in range(wins))
                gross_loss = sum(random.uniform(10, 100) for _ in range(losses))
                commission = trades * random.uniform(0.5, 2.0)
                swap = random.uniform(0, 5) if random.random() > 0.7 else 0
                
                daily_data.append(DailyTradingData(
                    date=current,
                    trades_count=trades,
                    winning_trades=wins,
                    losing_trades=losses,
                    gross_profit=round(gross_profit, 2),
                    gross_loss=round(gross_loss, 2),
                    net_pnl=round(gross_profit - gross_loss, 2),
                    commission=round(commission, 2),
                    swap=round(swap, 2),
                    total_broker_cost=round(commission + swap, 2),
                    win_rate=round((wins / trades) * 100, 1) if trades > 0 else 0,
                    avg_trade_size=round(random.uniform(0.05, 0.3), 2),
                    largest_win=round(max([random.uniform(20, 150) for _ in range(max(1, wins))]), 2) if wins > 0 else 0,
                    largest_loss=round(max([random.uniform(15, 100) for _ in range(max(1, losses))]), 2) if losses > 0 else 0
                ))
            else:
                daily_data.append(DailyTradingData(
                    date=current,
                    trades_count=0
                ))
        
        current += timedelta(days=1)
    
    return daily_data


def generate_trades(start_date: date, end_date: date, count: int = 50) -> List[TradeRecord]:
    """Generate mock trade records"""
    symbols = ["EURUSD", "GBPUSD", "XAUUSD", "USDJPY", "BTCUSD", "GBPJPY"]
    trades = []
    
    for i in range(count):
        days_range = (end_date - start_date).days
        if days_range <= 0:
            days_range = 1
        
        random_day = start_date + timedelta(days=random.randint(0, days_range))
        open_time = datetime.combine(random_day, datetime.min.time().replace(
            hour=random.randint(1, 22),
            minute=random.randint(0, 59)
        ))
        
        holding_mins = random.randint(5, 240)
        close_time = open_time + timedelta(minutes=holding_mins)
        
        is_win = random.random() > 0.45
        profit = random.uniform(20, 200) if is_win else -random.uniform(15, 150)
        
        symbol = random.choice(symbols)
        is_buy = random.random() > 0.5
        
        trades.append(TradeRecord(
            ticket=str(10000000 + i),
            symbol=symbol,
            type="BUY" if is_buy else "SELL",
            volume=round(random.uniform(0.01, 0.5), 2),
            open_time=open_time,
            close_time=close_time,
            open_price=round(random.uniform(1.0, 2000), 5),
            close_price=round(random.uniform(1.0, 2000), 5),
            profit=round(profit, 2),
            commission=round(random.uniform(0.5, 3), 2),
            swap=round(random.uniform(-2, 0), 2) if holding_mins > 120 else 0
        ))
    
    return sorted(trades, key=lambda t: t.open_time, reverse=True)


def calculate_activity_stats(trades: List[TradeRecord], daily_data: List[DailyTradingData]) -> TradingActivityStats:
    """Calculate enhanced trading activity statistics"""
    if not trades:
        return TradingActivityStats()
    
    # Volume stats
    volumes = [t.volume for t in trades]
    total_lots = sum(volumes)
    
    # Symbol breakdown
    symbol_counts = {}
    for t in trades:
        symbol_counts[t.symbol] = symbol_counts.get(t.symbol, 0) + 1
    
    most_traded = max(symbol_counts.items(), key=lambda x: x[1]) if symbol_counts else ("", 0)
    
    # Day breakdown
    day_counts = {}
    for t in trades:
        day_name = t.open_time.strftime("%A")
        day_counts[day_name] = day_counts.get(day_name, 0) + 1
    
    most_active_day = max(day_counts.items(), key=lambda x: x[1]) if day_counts else ("", 0)
    
    # Hour breakdown
    hour_counts = {}
    for t in trades:
        hour = t.open_time.hour
        hour_counts[hour] = hour_counts.get(hour, 0) + 1
    
    most_active_hour = max(hour_counts.items(), key=lambda x: x[1]) if hour_counts else (0, 0)
    
    # Session breakdown (approximate)
    asian = sum(1 for t in trades if 0 <= t.open_time.hour < 8)
    london = sum(1 for t in trades if 8 <= t.open_time.hour < 16)
    ny = sum(1 for t in trades if 16 <= t.open_time.hour < 24)
    
    # Trading days
    trading_days = len(set(t.open_time.date() for t in trades))
    
    return TradingActivityStats(
        total_trades=len(trades),
        total_lots=round(total_lots, 2),
        avg_lot_size=round(total_lots / len(trades), 3) if trades else 0,
        max_lot_size=round(max(volumes), 2) if volumes else 0,
        min_lot_size=round(min(volumes), 2) if volumes else 0,
        avg_trades_per_day=round(len(trades) / max(trading_days, 1), 1),
        most_active_day=most_active_day[0],
        most_active_day_trades=most_active_day[1],
        most_active_hour=most_active_hour[0],
        most_active_hour_trades=most_active_hour[1],
        trading_days=trading_days,
        most_traded_symbol=most_traded[0],
        most_traded_count=most_traded[1],
        symbol_breakdown=symbol_counts,
        asian_session_trades=asian,
        london_session_trades=london,
        ny_session_trades=ny
    )


def calculate_behavior_snapshot(trades: List[TradeRecord]) -> BehaviorSnapshot:
    """Calculate enhanced behavior analysis"""
    if not trades:
        return BehaviorSnapshot()
    
    # Separate wins and losses
    wins = [t for t in trades if t.profit > 0]
    losses = [t for t in trades if t.profit <= 0]
    
    # Calculate streaks
    max_win_streak = 0
    max_loss_streak = 0
    current_streak = 0
    current_type = ""
    streak_history = []
    
    for t in sorted(trades, key=lambda x: x.open_time):
        if t.profit > 0:
            if current_type == "win":
                current_streak += 1
            else:
                if current_type == "loss" and current_streak > 0:
                    streak_history.append(("loss", current_streak))
                current_streak = 1
                current_type = "win"
            max_win_streak = max(max_win_streak, current_streak)
        else:
            if current_type == "loss":
                current_streak += 1
            else:
                if current_type == "win" and current_streak > 0:
                    streak_history.append(("win", current_streak))
                current_streak = 1
                current_type = "loss"
            max_loss_streak = max(max_loss_streak, current_streak)
    
    # Average streaks
    win_streaks = [s[1] for s in streak_history if s[0] == "win"]
    loss_streaks = [s[1] for s in streak_history if s[0] == "loss"]
    
    # Holding times
    holding_times = []
    holding_times_win = []
    holding_times_loss = []
    
    for t in trades:
        if t.close_time:
            hold_mins = (t.close_time - t.open_time).total_seconds() / 60
            holding_times.append(hold_mins)
            if t.profit > 0:
                holding_times_win.append(hold_mins)
            else:
                holding_times_loss.append(hold_mins)
    
    # Risk metrics
    win_amounts = [t.profit for t in wins]
    loss_amounts = [abs(t.profit) for t in losses]
    
    avg_win = sum(win_amounts) / len(win_amounts) if win_amounts else 0
    avg_loss = sum(loss_amounts) / len(loss_amounts) if loss_amounts else 0
    
    profit_factor = sum(win_amounts) / sum(loss_amounts) if loss_amounts and sum(loss_amounts) > 0 else 0
    
    # Detect patterns
    overtrading_days = 0
    day_trade_counts = {}
    for t in trades:
        day_key = t.open_time.date()
        day_trade_counts[day_key] = day_trade_counts.get(day_key, 0) + 1
    overtrading_days = sum(1 for count in day_trade_counts.values() if count > 10)
    
    # Revenge trades (trade within 5 mins of a loss)
    revenge_count = 0
    sorted_trades = sorted(trades, key=lambda x: x.open_time)
    for i, t in enumerate(sorted_trades[1:], 1):
        prev_trade = sorted_trades[i-1]
        if prev_trade.profit < 0 and prev_trade.close_time:
            time_diff = (t.open_time - prev_trade.close_time).total_seconds() / 60
            if 0 < time_diff < 5:
                revenge_count += 1
    
    # Generate warnings
    warnings = []
    if avg_loss > avg_win * 1.5:
        warnings.append("Your average loss is significantly larger than your average win")
    if holding_times_loss and holding_times_win:
        avg_hold_loss = sum(holding_times_loss) / len(holding_times_loss)
        avg_hold_win = sum(holding_times_win) / len(holding_times_win)
        if avg_hold_loss > avg_hold_win * 1.3:
            warnings.append("You hold losing trades longer than winning trades")
    if overtrading_days > 3:
        warnings.append(f"Detected {overtrading_days} overtrading days (>10 trades)")
    if revenge_count > 5:
        warnings.append(f"Detected {revenge_count} potential revenge trades")
    if max_loss_streak >= 5:
        warnings.append(f"Had a {max_loss_streak} trade losing streak")
    
    return BehaviorSnapshot(
        current_streak=current_streak,
        current_streak_type=current_type,
        max_win_streak=max_win_streak,
        max_loss_streak=max_loss_streak,
        avg_win_streak=round(sum(win_streaks) / len(win_streaks), 1) if win_streaks else 0,
        avg_loss_streak=round(sum(loss_streaks) / len(loss_streaks), 1) if loss_streaks else 0,
        avg_holding_time_mins=round(sum(holding_times) / len(holding_times), 1) if holding_times else 0,
        avg_holding_time_winners=round(sum(holding_times_win) / len(holding_times_win), 1) if holding_times_win else 0,
        avg_holding_time_losers=round(sum(holding_times_loss) / len(holding_times_loss), 1) if holding_times_loss else 0,
        min_holding_time_mins=round(min(holding_times), 1) if holding_times else 0,
        max_holding_time_mins=round(max(holding_times), 1) if holding_times else 0,
        avg_win_amount=round(avg_win, 2),
        avg_loss_amount=round(avg_loss, 2),
        profit_factor=round(profit_factor, 2),
        risk_reward_ratio=round(avg_win / avg_loss, 2) if avg_loss > 0 else 0,
        overtrading_days=overtrading_days,
        revenge_trade_count=revenge_count,
        warnings=warnings
    )


# ─── API Endpoints ────────────────────────────────────────────────────────────

@user_accounts_router.get("/profile/{user_id}")
async def get_profile(user_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    """Get user's account profile with linked accounts"""
    profile = await get_user_profile(db, user_id)
    
    if not profile:
        # Create new profile
        profile = await create_user_profile(db, user_id)
    
    return {
        "user_id": profile.user_id,
        "accounts": [a.model_dump() for a in profile.accounts],
        "accounts_count": len(profile.accounts),
        "can_add_more": profile.can_add_account(),
        "max_accounts": profile.max_accounts
    }


@user_accounts_router.post("/link-account/{user_id}")
async def link_account(
    user_id: str,
    broker_id: str,
    broker_name: str,
    server: str,
    account_number: str,
    investor_password: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Link a new MT5/MT4 account to user profile.
    Maximum 3 accounts allowed. Once linked, cannot be disconnected.
    """
    # Get or create profile
    profile = await get_user_profile(db, user_id)
    if not profile:
        profile = await create_user_profile(db, user_id)
    
    # Check if can add more accounts
    if not profile.can_add_account():
        raise HTTPException(
            status_code=400, 
            detail=f"Maximum {profile.max_accounts} accounts allowed. Cannot add more."
        )
    
    # Check if account already linked
    existing = next((a for a in profile.accounts if a.account_number == account_number), None)
    if existing:
        raise HTTPException(status_code=400, detail="This account is already linked")
    
    # Create linked account (DEMO: would validate with MetaApi in production)
    now = datetime.now(timezone.utc)
    account = LinkedAccount(
        account_id=f"acc_{user_id}_{len(profile.accounts) + 1}",
        broker_id=broker_id,
        broker_name=broker_name,
        server=server,
        account_number=account_number,
        account_name=f"{broker_name} Account",
        linked_at=now,
        last_synced=now,
        # Demo data
        balance=round(random.uniform(1000, 15000), 2),
        equity=round(random.uniform(1000, 15000), 2),
        margin=round(random.uniform(100, 500), 2),
        free_margin=round(random.uniform(800, 14000), 2),
        profit=round(random.uniform(-500, 1000), 2)
    )
    
    # Add to profile
    updated_profile = await add_account_to_profile(db, user_id, account)
    
    return {
        "success": True,
        "message": f"Account linked successfully ({len(updated_profile.accounts)}/{updated_profile.max_accounts})",
        "account": account.model_dump(),
        "accounts_remaining": updated_profile.max_accounts - len(updated_profile.accounts)
    }


@user_accounts_router.get("/account-data/{account_id}")
async def get_account_data(
    account_id: str,
    start_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    user_id: str = Query("demo_user"),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Get account trading data for specified date range.
    Returns daily P&L, leakage tracker, activity stats, and behavior snapshot.
    """
    # Validate date range
    if start_date > end_date:
        raise HTTPException(status_code=400, detail="Start date must be before end date")
    
    if (end_date - start_date).days > 365:
        raise HTTPException(status_code=400, detail="Date range cannot exceed 365 days")
    
    # Get user profile
    profile = await get_user_profile(db, user_id)
    if not profile:
        # Use demo data
        broker_name = "Demo Account"
    else:
        account = profile.get_account(account_id)
        broker_name = account.broker_name if account else "Demo Account"
    
    # Generate data (DEMO: would fetch from MetaApi in production)
    daily_data = generate_daily_data(start_date, end_date)
    trades = generate_trades(start_date, end_date, count=min(100, (end_date - start_date).days * 3))
    
    # Calculate stats
    activity_stats = calculate_activity_stats(trades, daily_data)
    behavior_snapshot = calculate_behavior_snapshot(trades)
    
    # Calculate summary
    total_pnl = sum(d.net_pnl for d in daily_data)
    total_broker_cost = sum(d.total_broker_cost for d in daily_data)
    total_trades = sum(d.trades_count for d in daily_data)
    total_wins = sum(d.winning_trades for d in daily_data)
    trading_days = len([d for d in daily_data if d.trades_count > 0])
    
    summary = {
        "total_pnl": round(total_pnl, 2),
        "total_broker_cost": round(total_broker_cost, 2),
        "total_trades": total_trades,
        "total_wins": total_wins,
        "total_losses": total_trades - total_wins,
        "win_rate": round((total_wins / total_trades) * 100, 1) if total_trades > 0 else 0,
        "trading_days": trading_days,
        "avg_daily_pnl": round(total_pnl / trading_days, 2) if trading_days > 0 else 0,
        "avg_daily_trades": round(total_trades / trading_days, 1) if trading_days > 0 else 0,
        "cost_as_percent_of_profit": round((total_broker_cost / total_pnl) * 100, 1) if total_pnl > 0 else 0
    }
    
    return AccountDataResponse(
        account_id=account_id,
        broker_name=broker_name,
        date_range=DateRangeFilter(start_date=start_date, end_date=end_date),
        summary=summary,
        daily_data=daily_data,
        activity_stats=activity_stats,
        behavior_snapshot=behavior_snapshot,
        recent_trades=trades[:20]  # Return only recent 20
    )


@user_accounts_router.get("/date-presets")
async def get_date_presets():
    """Get common date range presets"""
    today = date.today()
    
    return {
        "presets": [
            {
                "id": "today",
                "label": "Today",
                "start_date": today.isoformat(),
                "end_date": today.isoformat()
            },
            {
                "id": "yesterday",
                "label": "Yesterday",
                "start_date": (today - timedelta(days=1)).isoformat(),
                "end_date": (today - timedelta(days=1)).isoformat()
            },
            {
                "id": "week",
                "label": "This Week",
                "start_date": (today - timedelta(days=today.weekday())).isoformat(),
                "end_date": today.isoformat()
            },
            {
                "id": "last_week",
                "label": "Last Week",
                "start_date": (today - timedelta(days=today.weekday() + 7)).isoformat(),
                "end_date": (today - timedelta(days=today.weekday() + 1)).isoformat()
            },
            {
                "id": "month",
                "label": "This Month",
                "start_date": today.replace(day=1).isoformat(),
                "end_date": today.isoformat()
            },
            {
                "id": "last_month",
                "label": "Last Month",
                "start_date": (today.replace(day=1) - timedelta(days=1)).replace(day=1).isoformat(),
                "end_date": (today.replace(day=1) - timedelta(days=1)).isoformat()
            },
            {
                "id": "quarter",
                "label": "This Quarter",
                "start_date": date(today.year, ((today.month - 1) // 3) * 3 + 1, 1).isoformat(),
                "end_date": today.isoformat()
            },
            {
                "id": "ytd",
                "label": "Year to Date",
                "start_date": date(today.year, 1, 1).isoformat(),
                "end_date": today.isoformat()
            },
            {
                "id": "last_30",
                "label": "Last 30 Days",
                "start_date": (today - timedelta(days=30)).isoformat(),
                "end_date": today.isoformat()
            },
            {
                "id": "last_90",
                "label": "Last 90 Days",
                "start_date": (today - timedelta(days=90)).isoformat(),
                "end_date": today.isoformat()
            }
        ]
    }
