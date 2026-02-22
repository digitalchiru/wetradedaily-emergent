"""
Broker X-Ray API Routes - Updated with Real CFD Broker Data
Comprehensive broker information for Indian retail traders
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timezone
import logging
import math

from api.v1.models.broker import (
    BrokerResponse, BrokerListResponse, RegulationTier,
    MT5ConnectionRequest, MT5ConnectionResponse, MT5AccountInfo,
    TradingStats, UserBrokerConnection, TradeHistory,
    CommunityPost, CommunityFeedResponse
)

logger = logging.getLogger(__name__)

broker_xray_router = APIRouter(prefix="/broker-xray", tags=["Broker X-Ray"])


# ─── Real CFD Broker Database (Popular for Indian Traders) ────────────────────
# Data sourced from broker websites, regulatory databases, and trading communities
BROKERS_DB = [
    {
        "id": "ic-markets",
        "name": "IC Markets",
        "logo_url": "https://www.icmarkets.com/assets/images/logo.svg",
        "regulation": "ASIC (Australia) / CySEC (Cyprus) / FSA (Seychelles)",
        "regulation_tier": 1,
        "rating": 4.8,
        "min_deposit": 200,  # USD
        "spread_from": 0.0,  # Raw spread account
        "spread_avg": 0.1,   # Average on EUR/USD
        "commission": 7.0,   # $7 per lot round turn (Raw account)
        "leverage": "1:500",
        "max_leverage": 500,
        "years_operating": 17,  # Founded 2007
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "ICMarketsSC-MT5",
            "ICMarketsSC-MT5-2",
            "ICMarkets-MT5",
            "ICMarkets-MT5-Demo01"
        ],
        "mt4_servers": [
            "ICMarketsSC-Live01",
            "ICMarketsSC-Live02", 
            "ICMarkets-Demo01"
        ],
        "supported_platforms": ["MT5", "MT4", "cTrader", "TradingView"],
        "best_for": "Scalpers & Day Traders",
        "tags": ["Forex", "CFD", "Low Spread", "Scalping", "ECN", "Raw Spread"],
        "execution_speed": "Under 40ms",
        "execution_type": "ECN/STP",
        "swap_long_eurusd": -6.71,
        "swap_short_eurusd": 1.29,
        "worst_spread": 1.2,  # During high volatility
        "nfp_spread": 2.5,    # During NFP
        "stability_score": 95,
        "margin_percentage": 0.2,
        "trust_score": 96,
        "cost_score": 92,
        "overall_score": 4.8,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller", "PayPal"],
        "withdrawal_time": "1-2 business days",
        "instruments": 2250,
        "forex_pairs": 61,
        "indices": 25,
        "commodities": 22,
        "crypto": 21
    },
    {
        "id": "exness",
        "name": "Exness",
        "logo_url": "https://www.exness.com/assets/images/exness-logo.svg",
        "regulation": "FCA (UK) / CySEC (Cyprus) / FSA (Seychelles) / FSCA (South Africa)",
        "regulation_tier": 1,
        "rating": 4.7,
        "min_deposit": 10,  # Very low entry
        "spread_from": 0.0,
        "spread_avg": 0.1,
        "commission": 7.0,  # Raw Spread account
        "leverage": "1:2000",  # Unlimited for some accounts
        "max_leverage": 2000,
        "years_operating": 16,  # Founded 2008
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "Exness-MT5Real",
            "Exness-MT5Real2",
            "Exness-MT5Real3",
            "Exness-MT5Trial"
        ],
        "mt4_servers": [
            "Exness-Real",
            "Exness-Real2",
            "Exness-Trial"
        ],
        "supported_platforms": ["MT5", "MT4", "Exness Terminal", "Exness Trade App"],
        "best_for": "Beginners & High Leverage Traders",
        "tags": ["Forex", "CFD", "High Leverage", "Low Deposit", "Instant Withdrawal", "Crypto"],
        "execution_speed": "Under 25ms",
        "execution_type": "Market Maker/ECN",
        "swap_long_eurusd": -5.89,
        "swap_short_eurusd": 0.94,
        "worst_spread": 2.0,
        "nfp_spread": 4.5,
        "stability_score": 88,
        "margin_percentage": 0.05,
        "trust_score": 91,
        "cost_score": 95,
        "overall_score": 4.7,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "UPI", "Credit Card", "Skrill", "Neteller", "Crypto"],
        "withdrawal_time": "Instant to 24 hours",
        "instruments": 200,
        "forex_pairs": 107,
        "indices": 11,
        "commodities": 10,
        "crypto": 35
    },
    {
        "id": "xm",
        "name": "XM Global",
        "logo_url": "https://www.xm.com/assets/images/xm-logo.svg",
        "regulation": "CySEC (Cyprus) / ASIC (Australia) / DFSA (Dubai) / FSC (Belize)",
        "regulation_tier": 1,
        "rating": 4.5,
        "min_deposit": 5,  # Very accessible
        "spread_from": 0.6,  # Standard account
        "spread_avg": 1.0,
        "commission": 0,  # Commission-free on standard
        "leverage": "1:888",
        "max_leverage": 888,
        "years_operating": 15,  # Founded 2009
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "XMGlobal-MT5",
            "XMGlobal-MT5-2",
            "XMGlobal-MT5-Demo"
        ],
        "mt4_servers": [
            "XMGlobal-Real",
            "XMGlobal-Real 2",
            "XMGlobal-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "XM App"],
        "best_for": "Beginners & Bonus Hunters",
        "tags": ["Forex", "CFD", "Beginner Friendly", "Education", "Bonuses", "Low Deposit"],
        "execution_speed": "Under 100ms",
        "execution_type": "Market Maker",
        "swap_long_eurusd": -7.12,
        "swap_short_eurusd": 0.88,
        "worst_spread": 3.5,
        "nfp_spread": 6.0,
        "stability_score": 78,
        "margin_percentage": 0.11,
        "trust_score": 85,
        "cost_score": 75,
        "overall_score": 4.5,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller"],
        "withdrawal_time": "24-48 hours",
        "instruments": 1000,
        "forex_pairs": 55,
        "indices": 30,
        "commodities": 8,
        "crypto": 31
    },
    {
        "id": "pepperstone",
        "name": "Pepperstone",
        "logo_url": "https://pepperstone.com/images/logo.svg",
        "regulation": "FCA (UK) / ASIC (Australia) / CySEC (Cyprus) / DFSA (Dubai)",
        "regulation_tier": 1,
        "rating": 4.7,
        "min_deposit": 200,
        "spread_from": 0.0,
        "spread_avg": 0.09,
        "commission": 7.0,  # Razor account
        "leverage": "1:500",
        "max_leverage": 500,
        "years_operating": 14,  # Founded 2010
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "Pepperstone-MT5-Live01",
            "Pepperstone-MT5-Live02",
            "Pepperstone-MT5-Demo"
        ],
        "mt4_servers": [
            "Pepperstone-Edge-Live01",
            "Pepperstone-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "cTrader", "TradingView"],
        "best_for": "Professional & Algo Traders",
        "tags": ["Forex", "CFD", "Low Spread", "ECN", "TradingView", "cTrader"],
        "execution_speed": "Under 30ms",
        "execution_type": "ECN/STP",
        "swap_long_eurusd": -6.25,
        "swap_short_eurusd": 1.12,
        "worst_spread": 1.5,
        "nfp_spread": 3.0,
        "stability_score": 93,
        "margin_percentage": 0.2,
        "trust_score": 94,
        "cost_score": 90,
        "overall_score": 4.7,
        "accepts_indian_clients": True,
        "inr_deposit": False,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller", "PayPal"],
        "withdrawal_time": "1-3 business days",
        "instruments": 1200,
        "forex_pairs": 62,
        "indices": 23,
        "commodities": 16,
        "crypto": 20
    },
    {
        "id": "fp-markets",
        "name": "FP Markets",
        "logo_url": "https://www.fpmarkets.com/images/logo.svg",
        "regulation": "ASIC (Australia) / CySEC (Cyprus) / FSA (St. Vincent)",
        "regulation_tier": 1,
        "rating": 4.6,
        "min_deposit": 100,
        "spread_from": 0.0,
        "spread_avg": 0.1,
        "commission": 6.0,  # $6 per lot round turn
        "leverage": "1:500",
        "max_leverage": 500,
        "years_operating": 19,  # Founded 2005
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "FPMarkets-MT5-Live",
            "FPMarkets-MT5-Demo"
        ],
        "mt4_servers": [
            "FPMarkets-Live",
            "FPMarkets-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "cTrader", "IRESS"],
        "best_for": "Multi-Asset Traders",
        "tags": ["Forex", "CFD", "Stocks", "ECN", "Low Commission", "DMA"],
        "execution_speed": "Under 40ms",
        "execution_type": "ECN/DMA",
        "swap_long_eurusd": -5.95,
        "swap_short_eurusd": 1.05,
        "worst_spread": 1.3,
        "nfp_spread": 2.8,
        "stability_score": 90,
        "margin_percentage": 0.2,
        "trust_score": 92,
        "cost_score": 91,
        "overall_score": 4.6,
        "accepts_indian_clients": True,
        "inr_deposit": False,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller"],
        "withdrawal_time": "1-2 business days",
        "instruments": 10000,
        "forex_pairs": 70,
        "indices": 19,
        "commodities": 8,
        "crypto": 12
    },
    {
        "id": "fxtm",
        "name": "FXTM (ForexTime)",
        "logo_url": "https://www.forextime.com/images/fxtm-logo.svg",
        "regulation": "FCA (UK) / CySEC (Cyprus) / FSCA (South Africa) / FSC (Mauritius)",
        "regulation_tier": 1,
        "rating": 4.4,
        "min_deposit": 50,
        "spread_from": 0.0,
        "spread_avg": 0.2,
        "commission": 4.0,  # ECN account
        "leverage": "1:1000",
        "max_leverage": 1000,
        "years_operating": 13,  # Founded 2011
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "FXTM-MT5-Live",
            "FXTM-MT5-Demo"
        ],
        "mt4_servers": [
            "FXTM-ECN-Live",
            "FXTM-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "FXTM Trader App"],
        "best_for": "Swing Traders & Copy Trading",
        "tags": ["Forex", "CFD", "Copy Trading", "Education", "High Leverage"],
        "execution_speed": "Under 50ms",
        "execution_type": "ECN/STP",
        "swap_long_eurusd": -6.80,
        "swap_short_eurusd": 0.75,
        "worst_spread": 2.8,
        "nfp_spread": 4.5,
        "stability_score": 82,
        "margin_percentage": 0.1,
        "trust_score": 86,
        "cost_score": 84,
        "overall_score": 4.4,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller", "Local Bank Transfer"],
        "withdrawal_time": "24-48 hours",
        "instruments": 250,
        "forex_pairs": 59,
        "indices": 11,
        "commodities": 5,
        "crypto": 5
    },
    {
        "id": "avatrade",
        "name": "AvaTrade",
        "logo_url": "https://www.avatrade.com/images/logo.svg",
        "regulation": "ASIC / FSA / FSCA / CBI (Ireland) / JFSA (Japan)",
        "regulation_tier": 1,
        "rating": 4.4,
        "min_deposit": 100,
        "spread_from": 0.9,
        "spread_avg": 1.3,
        "commission": 0,  # Commission-free
        "leverage": "1:400",
        "max_leverage": 400,
        "years_operating": 18,  # Founded 2006
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "AvaTrade-MT5",
            "AvaTrade-MT5-Demo"
        ],
        "mt4_servers": [
            "AvaTrade-Live",
            "AvaTrade-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "AvaTradeGO", "WebTrader", "AvaOptions"],
        "best_for": "Options & Crypto Traders",
        "tags": ["Forex", "CFD", "Crypto", "Options", "Education", "Copy Trading"],
        "execution_speed": "Under 60ms",
        "execution_type": "Market Maker",
        "swap_long_eurusd": -7.45,
        "swap_short_eurusd": 0.55,
        "worst_spread": 3.2,
        "nfp_spread": 5.5,
        "stability_score": 79,
        "margin_percentage": 0.25,
        "trust_score": 88,
        "cost_score": 72,
        "overall_score": 4.4,
        "accepts_indian_clients": True,
        "inr_deposit": False,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller"],
        "withdrawal_time": "1-2 business days",
        "instruments": 1250,
        "forex_pairs": 55,
        "indices": 33,
        "commodities": 17,
        "crypto": 20
    },
    {
        "id": "hfm",
        "name": "HFM (HotForex)",
        "logo_url": "https://www.hfm.com/images/hfm-logo.svg",
        "regulation": "FCA (UK) / CySEC (Cyprus) / DFSA (Dubai) / FSA (Seychelles)",
        "regulation_tier": 1,
        "rating": 4.3,
        "min_deposit": 5,
        "spread_from": 0.0,
        "spread_avg": 0.3,
        "commission": 6.0,  # Zero spread account
        "leverage": "1:1000",
        "max_leverage": 1000,
        "years_operating": 14,  # Founded 2010
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "HFMarkets-MT5-Live",
            "HFMarkets-MT5-Demo"
        ],
        "mt4_servers": [
            "HFMarkets-Live",
            "HFMarkets-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "HFM App"],
        "best_for": "Copy Trading & Low Capital",
        "tags": ["Forex", "CFD", "Copy Trading", "High Leverage", "Low Deposit"],
        "execution_speed": "Under 50ms",
        "execution_type": "STP/ECN",
        "swap_long_eurusd": -6.50,
        "swap_short_eurusd": 0.82,
        "worst_spread": 2.5,
        "nfp_spread": 4.8,
        "stability_score": 81,
        "margin_percentage": 0.1,
        "trust_score": 84,
        "cost_score": 86,
        "overall_score": 4.3,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller", "Fasapay"],
        "withdrawal_time": "24-48 hours",
        "instruments": 1200,
        "forex_pairs": 50,
        "indices": 23,
        "commodities": 13,
        "crypto": 40
    },
    {
        "id": "fbs",
        "name": "FBS",
        "logo_url": "https://fbs.com/images/fbs-logo.svg",
        "regulation": "CySEC (Cyprus) / FSC (Belize) / ASIC (Australia)",
        "regulation_tier": 2,
        "rating": 4.2,
        "min_deposit": 1,  # Extremely low
        "spread_from": 0.0,
        "spread_avg": 0.5,
        "commission": 0,
        "leverage": "1:3000",
        "max_leverage": 3000,
        "years_operating": 15,  # Founded 2009
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "FBS-MT5-Real",
            "FBS-MT5-Demo"
        ],
        "mt4_servers": [
            "FBS-Real",
            "FBS-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "FBS Trader"],
        "best_for": "Micro Account Traders",
        "tags": ["Forex", "CFD", "High Leverage", "Micro Accounts", "Bonuses", "Low Deposit"],
        "execution_speed": "Under 100ms",
        "execution_type": "Market Maker",
        "swap_long_eurusd": -7.80,
        "swap_short_eurusd": 0.45,
        "worst_spread": 4.0,
        "nfp_spread": 7.0,
        "stability_score": 72,
        "margin_percentage": 0.03,
        "trust_score": 75,
        "cost_score": 80,
        "overall_score": 4.2,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller", "Perfect Money", "Crypto"],
        "withdrawal_time": "15 mins - 48 hours",
        "instruments": 550,
        "forex_pairs": 37,
        "indices": 11,
        "commodities": 5,
        "crypto": 5
    },
    {
        "id": "octafx",
        "name": "OctaFX",
        "logo_url": "https://octafx.com/images/logo.svg",
        "regulation": "CySEC (Cyprus) / FSA (St. Vincent)",
        "regulation_tier": 2,
        "rating": 4.2,
        "min_deposit": 25,
        "spread_from": 0.4,
        "spread_avg": 0.8,
        "commission": 0,
        "leverage": "1:500",
        "max_leverage": 500,
        "years_operating": 13,  # Founded 2011
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "OctaFX-MT5-Real",
            "OctaFX-MT5-Demo"
        ],
        "mt4_servers": [
            "OctaFX-Real",
            "OctaFX-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "OctaTrader"],
        "best_for": "Copy Trading in Asia",
        "tags": ["Forex", "CFD", "Copy Trading", "Asian Markets", "Low Deposit"],
        "execution_speed": "Under 50ms",
        "execution_type": "ECN",
        "swap_long_eurusd": -6.20,
        "swap_short_eurusd": 0.90,
        "worst_spread": 2.8,
        "nfp_spread": 5.0,
        "stability_score": 78,
        "margin_percentage": 0.2,
        "trust_score": 76,
        "cost_score": 82,
        "overall_score": 4.2,
        "accepts_indian_clients": True,
        "inr_deposit": True,
        "deposit_methods": ["Bank Wire", "UPI", "Credit Card", "Skrill", "Neteller", "Crypto"],
        "withdrawal_time": "1-3 hours",
        "instruments": 230,
        "forex_pairs": 35,
        "indices": 10,
        "commodities": 4,
        "crypto": 30
    },
    {
        "id": "fxpro",
        "name": "FxPro",
        "logo_url": "https://www.fxpro.com/images/logo.svg",
        "regulation": "FCA (UK) / CySEC (Cyprus) / FSCA (South Africa) / SCB (Bahamas)",
        "regulation_tier": 1,
        "rating": 4.5,
        "min_deposit": 100,
        "spread_from": 0.0,
        "spread_avg": 0.3,
        "commission": 9.0,  # cTrader account
        "leverage": "1:500",
        "max_leverage": 500,
        "years_operating": 18,  # Founded 2006
        "fund_segregation": True,
        "negative_balance_protection": True,
        "regulatory_actions": 0,
        "mt5_servers": [
            "FxPro-MT5",
            "FxPro-MT5-Demo"
        ],
        "mt4_servers": [
            "FxPro.com-Live",
            "FxPro.com-Demo"
        ],
        "supported_platforms": ["MT5", "MT4", "cTrader", "FxPro Edge"],
        "best_for": "Professional Traders",
        "tags": ["Forex", "CFD", "Professional", "Multiple Platforms", "ECN"],
        "execution_speed": "Under 13ms",
        "execution_type": "NDD/ECN",
        "swap_long_eurusd": -6.10,
        "swap_short_eurusd": 1.15,
        "worst_spread": 2.0,
        "nfp_spread": 3.8,
        "stability_score": 91,
        "margin_percentage": 0.2,
        "trust_score": 93,
        "cost_score": 82,
        "overall_score": 4.5,
        "accepts_indian_clients": True,
        "inr_deposit": False,
        "deposit_methods": ["Bank Wire", "Credit Card", "Skrill", "Neteller", "PayPal"],
        "withdrawal_time": "1-2 business days",
        "instruments": 2100,
        "forex_pairs": 70,
        "indices": 30,
        "commodities": 18,
        "crypto": 20
    }
]


# ─── Cost Calculation Algorithms ──────────────────────────────────────────────

def calculate_spread_cost(spread_pips: float, lot_size: float, pip_value: float = 10) -> float:
    """Calculate spread cost per trade
    Standard pip value for 1 lot = $10 for most major pairs
    """
    return spread_pips * lot_size * pip_value


def calculate_commission_cost(commission_per_lot: float, lot_size: float) -> float:
    """Calculate commission cost per trade (round turn)"""
    return commission_per_lot * lot_size


def calculate_swap_cost(swap_rate: float, lot_size: float, days_held: float = 1) -> float:
    """Calculate swap/overnight cost
    Swap is typically quoted per lot per night
    """
    return abs(swap_rate) * lot_size * days_held


def calculate_monthly_costs(
    account_size: float,
    lot_size: float,
    trades_per_day: int,
    days_per_month: int,
    spread_pips: float,
    commission: float,
    avg_swap: float,
    holding_type: str = "intraday"
) -> dict:
    """Calculate total monthly trading costs"""
    total_trades = trades_per_day * days_per_month
    
    # Spread cost per trade
    spread_cost = calculate_spread_cost(spread_pips, lot_size)
    total_spread = spread_cost * total_trades
    
    # Commission cost
    comm_cost = calculate_commission_cost(commission, lot_size)
    total_commission = comm_cost * total_trades
    
    # Swap cost (only for swing traders)
    if holding_type.lower() in ["swing", "position"]:
        avg_hold_days = 3 if holding_type.lower() == "swing" else 14
        swap_per_trade = calculate_swap_cost(avg_swap, lot_size, avg_hold_days)
    else:
        swap_per_trade = 0
    total_swap = swap_per_trade * total_trades
    
    # Slippage estimate (0.2-0.5 pips per trade for ECN brokers)
    slippage_pips = 0.3
    slippage_cost = calculate_spread_cost(slippage_pips, lot_size)
    total_slippage = slippage_cost * total_trades
    
    total_cost = total_spread + total_commission + total_swap + total_slippage
    cost_percentage = (total_cost / account_size) * 100 if account_size > 0 else 0
    
    return {
        "spread_per_trade": round(spread_cost, 2),
        "commission_per_trade": round(comm_cost, 2),
        "swap_per_trade": round(swap_per_trade, 2),
        "slippage_per_trade": round(slippage_cost, 2),
        "total_per_trade": round(spread_cost + comm_cost + slippage_cost, 2),
        "monthly_spread": round(total_spread, 2),
        "monthly_commission": round(total_commission, 2),
        "monthly_swap": round(total_swap, 2),
        "monthly_slippage": round(total_slippage, 2),
        "total_monthly_cost": round(total_cost, 2),
        "cost_percentage": round(cost_percentage, 2),
        "total_trades": total_trades
    }


def calculate_strategy_edge(
    win_rate: float,
    risk_reward: float,
    cost_per_trade: float,
    avg_risk: float
) -> dict:
    """Calculate strategy edge before and after costs
    
    Edge = (Win% × Avg Win) - (Loss% × Avg Loss)
    With 1R risk, Avg Win = R × RR, Avg Loss = R
    """
    loss_rate = 100 - win_rate
    
    # Expected value per trade (in terms of R)
    expected_r = (win_rate / 100 * risk_reward) - (loss_rate / 100 * 1)
    
    # Edge in currency
    edge_before = expected_r * avg_risk
    
    # Cost impact
    edge_after = edge_before - cost_per_trade
    edge_erosion = (cost_per_trade / edge_before * 100) if edge_before > 0 else 100
    
    # Breakeven win rate (with costs)
    # At breakeven: W × RR - (1-W) × 1 = Cost/Risk
    cost_in_r = cost_per_trade / avg_risk if avg_risk > 0 else 0
    # W × RR - 1 + W = cost_in_r
    # W × (RR + 1) = 1 + cost_in_r
    breakeven_wr = ((1 + cost_in_r) / (risk_reward + 1)) * 100 if (risk_reward + 1) > 0 else 50
    
    return {
        "expected_r": round(expected_r, 3),
        "edge_before_costs": round(edge_before, 2),
        "edge_after_costs": round(edge_after, 2),
        "edge_erosion_percent": round(min(edge_erosion, 100), 1),
        "breakeven_winrate": round(breakeven_wr, 1),
        "original_winrate": win_rate,
        "strategy_viable": edge_after > 0
    }


def calculate_capital_requirements(
    risk_per_trade: float,
    lot_size: float,
    stop_loss_pips: float,
    leverage: int,
    pip_value: float = 10
) -> dict:
    """Calculate capital requirements for Indian retail traders
    
    Recommends safe capital based on:
    - 1-2% risk per trade rule
    - Account for margin requirements
    - Buffer for drawdowns
    """
    # Risk amount in currency
    risk_amount = stop_loss_pips * lot_size * pip_value
    
    # Minimum capital for 2% risk rule
    min_capital_2pct = risk_amount / 0.02
    
    # Minimum capital for 1% risk rule (recommended)
    min_capital_1pct = risk_amount / 0.01
    
    # Margin required
    contract_value = lot_size * 100000  # Standard lot = 100,000 units
    margin_required = contract_value / leverage
    
    # Safe capital (1% risk + 50% buffer for drawdown)
    safe_capital = min_capital_1pct * 1.5
    
    # Recommended for Indian traders (considering INR conversion ~83)
    inr_multiplier = 83
    
    # Starter, comfortable, professional levels in INR
    starter_usd = max(200, margin_required * 2)
    comfortable_usd = max(500, min_capital_2pct)
    professional_usd = max(2000, safe_capital)
    
    return {
        "margin_required_usd": round(margin_required, 2),
        "min_capital_2pct_rule": round(min_capital_2pct, 2),
        "min_capital_1pct_rule": round(min_capital_1pct, 2),
        "recommended_safe_capital": round(safe_capital, 2),
        "starter_usd": round(starter_usd, 2),
        "comfortable_usd": round(comfortable_usd, 2),
        "professional_usd": round(professional_usd, 2),
        "starter_inr": round(starter_usd * inr_multiplier, 0),
        "comfortable_inr": round(comfortable_usd * inr_multiplier, 0),
        "professional_inr": round(professional_usd * inr_multiplier, 0),
        "risk_amount": round(risk_amount, 2)
    }


# ─── Suggested Brokers Endpoints ──────────────────────────────────────────────

@broker_xray_router.get("/suggested", response_model=BrokerListResponse)
async def get_suggested_brokers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    filter_tags: Optional[str] = Query(None, description="Comma-separated tags to filter"),
    search: Optional[str] = Query(None, description="Search broker by name"),
    sort_by: Optional[str] = Query("overall_score", description="Sort field"),
    sort_order: Optional[str] = Query("desc", description="asc or desc")
):
    """Get list of suggested CFD brokers for Indian traders"""
    brokers = BROKERS_DB.copy()
    
    # Filter by tags
    if filter_tags:
        tags = [t.strip().lower() for t in filter_tags.split(",")]
        brokers = [
            b for b in brokers 
            if any(tag in [t.lower() for t in b.get("tags", [])] for tag in tags)
        ]
    
    # Search by name
    if search:
        search_lower = search.lower()
        brokers = [b for b in brokers if search_lower in b["name"].lower()]
    
    # Sort
    reverse = sort_order == "desc"
    if sort_by in ["rating", "trust_score", "cost_score", "overall_score", "years_operating", "min_deposit"]:
        brokers = sorted(brokers, key=lambda x: x.get(sort_by, 0), reverse=reverse)
    
    # Paginate
    total = len(brokers)
    start = (page - 1) * page_size
    end = start + page_size
    paginated = brokers[start:end]
    
    return BrokerListResponse(
        brokers=[BrokerResponse(**b) for b in paginated],
        total=total,
        page=page,
        page_size=page_size
    )


@broker_xray_router.get("/broker/{broker_id}")
async def get_broker_details(broker_id: str):
    """Get comprehensive information about a specific broker"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    return broker


@broker_xray_router.get("/servers/{broker_id}")
async def get_broker_servers(broker_id: str):
    """Get MT5/MT4 server list for a broker"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    
    return {
        "broker_id": broker_id,
        "broker_name": broker["name"],
        "mt5_servers": broker.get("mt5_servers", []),
        "mt4_servers": broker.get("mt4_servers", []),
        "supported_platforms": broker.get("supported_platforms", [])
    }


@broker_xray_router.post("/calculate-costs")
async def calculate_costs(
    broker_id: str,
    account_size: float = Query(..., description="Account size in USD"),
    lot_size: float = Query(0.1, description="Lot size per trade"),
    trades_per_day: int = Query(3, description="Number of trades per day"),
    days_per_month: int = Query(20, description="Trading days per month"),
    holding_type: str = Query("intraday", description="intraday, swing, or position")
):
    """Calculate trading costs for a specific broker"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    
    # Use average spread and swap
    spread = broker.get("spread_avg", 0.5)
    commission = broker.get("commission", 0)
    avg_swap = (abs(broker.get("swap_long_eurusd", 0)) + abs(broker.get("swap_short_eurusd", 0))) / 2
    
    costs = calculate_monthly_costs(
        account_size=account_size,
        lot_size=lot_size,
        trades_per_day=trades_per_day,
        days_per_month=days_per_month,
        spread_pips=spread,
        commission=commission,
        avg_swap=avg_swap,
        holding_type=holding_type
    )
    
    return {
        "broker": broker["name"],
        **costs
    }


@broker_xray_router.post("/strategy-analysis")
async def analyze_strategy(
    broker_id: str,
    win_rate: float = Query(..., ge=0, le=100, description="Win rate percentage"),
    risk_reward: float = Query(..., gt=0, description="Risk to reward ratio"),
    trades_per_month: int = Query(60, description="Number of trades per month"),
    risk_per_trade: float = Query(50, description="Risk amount per trade in USD")
):
    """Analyze if broker costs will kill your strategy edge"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    
    # Calculate cost per trade
    spread = broker.get("spread_avg", 0.5)
    commission = broker.get("commission", 0)
    lot_size = 0.1  # Assume 0.1 lot
    
    spread_cost = calculate_spread_cost(spread, lot_size)
    comm_cost = calculate_commission_cost(commission, lot_size)
    slippage = calculate_spread_cost(0.3, lot_size)  # Estimated slippage
    
    cost_per_trade = spread_cost + comm_cost + slippage
    
    analysis = calculate_strategy_edge(
        win_rate=win_rate,
        risk_reward=risk_reward,
        cost_per_trade=cost_per_trade,
        avg_risk=risk_per_trade
    )
    
    return {
        "broker": broker["name"],
        "cost_per_trade": round(cost_per_trade, 2),
        "trades_per_month": trades_per_month,
        "monthly_cost_impact": round(cost_per_trade * trades_per_month, 2),
        **analysis
    }


@broker_xray_router.post("/capital-requirements")
async def get_capital_requirements(
    broker_id: str,
    lot_size: float = Query(0.1, description="Lot size"),
    stop_loss_pips: float = Query(30, description="Stop loss in pips")
):
    """Calculate recommended capital for Indian traders"""
    broker = next((b for b in BROKERS_DB if b["id"] == broker_id), None)
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    
    leverage = broker.get("max_leverage", 100)
    
    requirements = calculate_capital_requirements(
        risk_per_trade=0.01,  # 1% risk
        lot_size=lot_size,
        stop_loss_pips=stop_loss_pips,
        leverage=leverage
    )
    
    return {
        "broker": broker["name"],
        "leverage": f"1:{leverage}",
        "min_deposit_broker": broker.get("min_deposit", 0),
        **requirements
    }


# ─── MT5 Connection Endpoints ─────────────────────────────────────────────────

@broker_xray_router.post("/connect", response_model=MT5ConnectionResponse)
async def connect_mt5_account(request: MT5ConnectionRequest):
    """
    Connect MT5 account to WeTradeDaily.
    
    DEMO MODE: Real MT5 connection requires MetaApi integration.
    To enable real connections:
    1. Sign up at metaapi.cloud
    2. Get your API token
    3. Add METAAPI_TOKEN to backend/.env
    
    For now, this returns demo data for UI testing.
    """
    logger.info(f"MT5 connection attempt: {request.broker_name} / {request.server}")
    
    # Find broker
    broker = next(
        (b for b in BROKERS_DB if b["name"].lower() == request.broker_name.lower()), 
        None
    )
    
    if not broker:
        # Try partial match
        broker = next(
            (b for b in BROKERS_DB if request.broker_name.lower() in b["name"].lower()), 
            None
        )
    
    if not broker:
        return MT5ConnectionResponse(
            success=False,
            message=f"Broker '{request.broker_name}' not found. Please select from the dropdown."
        )
    
    # Validate server
    all_servers = broker.get("mt5_servers", []) + broker.get("mt4_servers", [])
    if request.server not in all_servers:
        return MT5ConnectionResponse(
            success=False,
            message=f"Server '{request.server}' not found for {broker['name']}."
        )
    
    # DEMO: Return mock successful connection
    mock_account_info = {
        "login": request.account_id,
        "name": "Demo Trader",
        "server": request.server,
        "currency": "USD",
        "balance": 5000.00,
        "equity": 5125.50,
        "margin": 500.00,
        "free_margin": 4625.50,
        "leverage": broker.get("leverage", "1:100"),
        "profit": 125.50
    }
    
    return MT5ConnectionResponse(
        success=True,
        message="Connected successfully (DEMO MODE). Real MT5 integration coming soon.",
        connection_id=f"demo_{request.account_id}_{int(datetime.now(timezone.utc).timestamp())}",
        account_info=mock_account_info
    )


# ─── Community Feed (unchanged) ───────────────────────────────────────────────

COMMUNITY_POSTS = [
    {
        "id": "post-1",
        "author": "WeTradeDaily",
        "avatar": "WD",
        "title": "BTC Long Setup - Liquidity Sweep Complete",
        "description": "Liquidity swept at 98.5K, now looking for OB rejection entry at 99.2K. Targeting 102K with stops below sweep.",
        "symbol": "BTCUSD",
        "direction": "LONG",
        "likes": 156,
        "upvotes": 34,
        "created_at": datetime.now(timezone.utc),
        "is_official": True,
        "is_pinned": True
    },
    {
        "id": "post-2",
        "author": "SMC_Trader",
        "avatar": "ST",
        "title": "EURUSD FVG Fill Analysis",
        "description": "H4 FVG at 1.0842 filled perfectly. Entered long, targeting 1.0890. Risk:Reward 1:3",
        "symbol": "EURUSD",
        "direction": "LONG",
        "likes": 89,
        "upvotes": 18,
        "created_at": datetime.now(timezone.utc),
        "is_official": False,
        "is_pinned": False
    },
    {
        "id": "post-3",
        "author": "GoldTrader",
        "avatar": "GT",
        "title": "XAUUSD Supply Zone Short",
        "description": "H4 supply zone rejection + bearish divergence. Shorting from 2645, TP at 2620.",
        "symbol": "XAUUSD",
        "direction": "SHORT",
        "likes": 112,
        "upvotes": 27,
        "created_at": datetime.now(timezone.utc),
        "is_official": False,
        "is_pinned": False
    }
]


@broker_xray_router.get("/community/feed", response_model=CommunityFeedResponse)
async def get_community_feed(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50)
):
    """Get community trade ideas"""
    sorted_posts = sorted(
        COMMUNITY_POSTS, 
        key=lambda x: (x.get("is_pinned", False), x.get("likes", 0)), 
        reverse=True
    )
    
    start = (page - 1) * page_size
    end = start + page_size
    
    return CommunityFeedResponse(
        posts=[CommunityPost(**p) for p in sorted_posts[start:end]],
        trending_setups=["OB + Liquidity Sweep", "FVG Fill", "Supply/Demand Flip"],
        trending_brokers=["IC Markets", "Exness", "Pepperstone"],
        top_performers=["BTC Long 1:5 RR", "XAUUSD Breakout", "EURUSD Scalp"]
    )


@broker_xray_router.post("/community/post/{post_id}/like")
async def like_post(post_id: str):
    post = next((p for p in COMMUNITY_POSTS if p["id"] == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"success": True, "message": "Post liked", "new_likes": post["likes"] + 1}


@broker_xray_router.post("/community/post/{post_id}/upvote")
async def upvote_post(post_id: str):
    post = next((p for p in COMMUNITY_POSTS if p["id"] == post_id), None)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"success": True, "message": "Post upvoted", "new_upvotes": post["upvotes"] + 1}


@broker_xray_router.get("/user/connections")
async def get_user_connections(user_id: str = "demo_user"):
    return {
        "user_id": user_id,
        "connections": [],
        "message": "Connect your MT5/MT4 account to see your trading data here."
    }


@broker_xray_router.delete("/user/connections/{connection_id}")
async def disconnect_account(connection_id: str):
    return {"success": True, "message": f"Connection {connection_id} removed."}
