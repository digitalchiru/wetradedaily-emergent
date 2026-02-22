"""
SMC (Smart Money Concepts) Analysis Service
Implements ICT trading algorithms for:
1. Market Structure (BOS/CHoCH)
2. Liquidity Zones (EQH/EQL)
3. Fair Value Gaps (FVG)
4. Order Blocks (OB)
5. Premium/Discount Zones (OTE)
"""

import numpy as np
import pandas as pd
from typing import List, Dict, Optional, Tuple, Any
from dataclasses import dataclass, asdict, field
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

def convert_numpy_types(obj: Any) -> Any:
    """Convert numpy types to Python native types for JSON serialization"""
    if isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.bool_):
        return bool(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, dict):
        return {k: convert_numpy_types(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_numpy_types(i) for i in obj]
    return obj

@dataclass
class SwingPoint:
    index: int
    price: float
    type: str  # 'high' or 'low'
    timestamp: str  # ISO format string

@dataclass
class MarketStructureResult:
    bias: str  # 'Bullish', 'Bearish', 'Neutral'
    trend: str  # 'Uptrend', 'Downtrend', 'Ranging'
    bias_score: int  # 1-5
    last_bos: Optional[Dict] = None
    last_choch: Optional[Dict] = None
    swing_highs: List[Dict] = None
    swing_lows: List[Dict] = None
    structure_note: str = ""

@dataclass
class LiquidityZone:
    type: str  # 'buy_side' or 'sell_side'
    price: float
    price_high: float
    price_low: float
    strength: str  # 'strong', 'medium', 'weak'
    touches: int
    status: str  # 'untested', 'tested', 'swept'
    distance_percent: float

@dataclass 
class FairValueGap:
    type: str  # 'bullish' or 'bearish'
    top: float
    bottom: float
    mid: float
    size: float
    size_percent: float
    filled_percent: float
    timestamp: str  # ISO format string

@dataclass
class OrderBlock:
    type: str  # 'bullish' or 'bearish'
    high: float
    low: float
    strength: str
    impulse_strength: float
    mitigated: bool
    timestamp: str  # ISO format string

@dataclass
class PremiumDiscountResult:
    swing_high: float
    swing_low: float
    equilibrium: float
    current_price: float
    current_zone: str  # 'premium', 'discount', 'equilibrium'
    position_percent: float
    ote_high: float  # 61.8%
    ote_low: float   # 79%
    fib_levels: Dict[str, float]


class SMCAnalyzer:
    """Smart Money Concepts Analysis Engine"""
    
    def __init__(self, swing_lookback: int = 5, atr_period: int = 14):
        self.swing_lookback = swing_lookback
        self.atr_period = atr_period
    
    def analyze_all(self, df: pd.DataFrame, current_price: float = None) -> Dict:
        """Run all SMC analysis on OHLC data"""
        if len(df) < self.swing_lookback * 2 + 1:
            return {"error": "Insufficient data for analysis"}
        
        if current_price is None:
            current_price = float(df['close'].iloc[-1])
        else:
            current_price = float(current_price)
        
        # Calculate ATR for various uses
        atr = self._calculate_atr(df)
        
        # Run all analyses
        structure = self.analyze_market_structure(df, atr)
        liquidity = self.analyze_liquidity_zones(df, current_price, atr)
        fvgs = self.analyze_fair_value_gaps(df, atr)
        order_blocks = self.analyze_order_blocks(df, atr)
        premium_discount = self.analyze_premium_discount(df, current_price)
        
        result = {
            "market_structure": convert_numpy_types(asdict(structure)) if structure else None,
            "liquidity_zones": [convert_numpy_types(asdict(z)) for z in liquidity],
            "fair_value_gaps": [convert_numpy_types(asdict(f)) for f in fvgs],
            "order_blocks": [convert_numpy_types(asdict(ob)) for ob in order_blocks],
            "premium_discount": convert_numpy_types(asdict(premium_discount)) if premium_discount else None,
            "current_price": float(current_price),
            "analysis_time": datetime.utcnow().isoformat()
        }
        
        return convert_numpy_types(result)
    
    def _calculate_atr(self, df: pd.DataFrame) -> pd.Series:
        """Calculate Average True Range"""
        high_low = df['high'] - df['low']
        high_close = np.abs(df['high'] - df['close'].shift())
        low_close = np.abs(df['low'] - df['close'].shift())
        tr = np.maximum(high_low, np.maximum(high_close, low_close))
        return tr.rolling(self.atr_period).mean()
    
    def _find_swing_points(self, df: pd.DataFrame) -> Tuple[List[SwingPoint], List[SwingPoint]]:
        """Detect swing highs and swing lows"""
        swing_highs = []
        swing_lows = []
        lookback = self.swing_lookback
        
        for i in range(lookback, len(df) - lookback):
            # Check for swing high
            window_highs = df['high'].iloc[i-lookback:i+lookback+1]
            if df['high'].iloc[i] == window_highs.max():
                ts = df.index[i]
                ts_str = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts)
                swing_highs.append(SwingPoint(
                    index=i,
                    price=float(df['high'].iloc[i]),
                    type='high',
                    timestamp=ts_str
                ))
            
            # Check for swing low
            window_lows = df['low'].iloc[i-lookback:i+lookback+1]
            if df['low'].iloc[i] == window_lows.min():
                ts = df.index[i]
                ts_str = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts)
                swing_lows.append(SwingPoint(
                    index=i,
                    price=float(df['low'].iloc[i]),
                    type='low',
                    timestamp=ts_str
                ))
        
        return swing_highs, swing_lows
    
    # ==================== MARKET STRUCTURE ====================
    def analyze_market_structure(self, df: pd.DataFrame, atr: pd.Series) -> MarketStructureResult:
        """
        Analyze market structure using ICT concepts:
        - Identify swing highs/lows
        - Detect BOS (Break of Structure)
        - Detect CHoCH (Change of Character)
        - Calculate bias score
        """
        swing_highs, swing_lows = self._find_swing_points(df)
        
        if len(swing_highs) < 2 or len(swing_lows) < 2:
            return MarketStructureResult(
                bias="Neutral",
                trend="Ranging",
                bias_score=3,
                structure_note="Insufficient swing points for analysis"
            )
        
        # Analyze structure
        current_price = df['close'].iloc[-1]
        
        # Check for higher highs/higher lows (bullish) or lower highs/lower lows (bearish)
        recent_highs = [sh.price for sh in swing_highs[-4:]]
        recent_lows = [sl.price for sl in swing_lows[-4:]]
        
        # Count consecutive HH/HL or LH/LL
        hh_count = sum(1 for i in range(1, len(recent_highs)) if recent_highs[i] > recent_highs[i-1])
        ll_count = sum(1 for i in range(1, len(recent_lows)) if recent_lows[i] < recent_lows[i-1])
        hl_count = sum(1 for i in range(1, len(recent_lows)) if recent_lows[i] > recent_lows[i-1])
        lh_count = sum(1 for i in range(1, len(recent_highs)) if recent_highs[i] < recent_highs[i-1])
        
        # Determine bias
        bullish_score = hh_count + hl_count
        bearish_score = ll_count + lh_count
        
        if bullish_score > bearish_score + 1:
            bias = "Bullish"
            trend = "Uptrend"
            bias_score = min(5, 3 + bullish_score - bearish_score)
        elif bearish_score > bullish_score + 1:
            bias = "Bearish"
            trend = "Downtrend"
            bias_score = max(1, 3 - (bearish_score - bullish_score))
        else:
            bias = "Neutral"
            trend = "Ranging"
            bias_score = 3
        
        # Check for BOS
        last_bos = None
        if len(swing_highs) >= 2 and current_price > swing_highs[-1].price:
            last_bos = {
                "type": "bullish",
                "level": swing_highs[-1].price,
                "broken": True
            }
        elif len(swing_lows) >= 2 and current_price < swing_lows[-1].price:
            last_bos = {
                "type": "bearish",
                "level": swing_lows[-1].price,
                "broken": True
            }
        
        # Check for CHoCH (structure shift)
        last_choch = None
        if bias == "Bullish" and len(swing_lows) >= 2:
            prev_hl = swing_lows[-2].price
            if current_price < prev_hl:
                last_choch = {
                    "type": "bearish",
                    "level": prev_hl,
                    "significance": "Potential trend reversal"
                }
        elif bias == "Bearish" and len(swing_highs) >= 2:
            prev_lh = swing_highs[-2].price
            if current_price > prev_lh:
                last_choch = {
                    "type": "bullish",
                    "level": prev_lh,
                    "significance": "Potential trend reversal"
                }
        
        # Generate structure note
        if last_bos:
            structure_note = f"BOS confirmed {'above' if last_bos['type'] == 'bullish' else 'below'} ${last_bos['level']:,.2f}"
        elif last_choch:
            structure_note = f"CHoCH detected - {last_choch['significance']}"
        else:
            structure_note = f"Market in {trend.lower()} - monitoring for structure break"
        
        return MarketStructureResult(
            bias=bias,
            trend=trend,
            bias_score=bias_score,
            last_bos=last_bos,
            last_choch=last_choch,
            swing_highs=[{"price": sh.price, "index": sh.index} for sh in swing_highs[-5:]],
            swing_lows=[{"price": sl.price, "index": sl.index} for sl in swing_lows[-5:]],
            structure_note=structure_note
        )
    
    # ==================== LIQUIDITY ZONES ====================
    def analyze_liquidity_zones(self, df: pd.DataFrame, current_price: float, atr: pd.Series) -> List[LiquidityZone]:
        """
        Detect liquidity zones:
        - Buy-side liquidity: Above swing highs (where shorts have stops)
        - Sell-side liquidity: Below swing lows (where longs have stops)
        - Equal highs/lows indicate stronger liquidity pools
        """
        swing_highs, swing_lows = self._find_swing_points(df)
        zones = []
        
        tolerance = atr.iloc[-1] * 0.3 if not pd.isna(atr.iloc[-1]) else current_price * 0.003
        
        # Find buy-side liquidity (above current price)
        buy_side_highs = [sh for sh in swing_highs if sh.price > current_price]
        if buy_side_highs:
            # Group equal highs
            groups = self._group_equal_levels([sh.price for sh in buy_side_highs], tolerance)
            for group in groups[:3]:  # Top 3 zones
                avg_price = np.mean(group)
                touches = len(group)
                distance = ((avg_price - current_price) / current_price) * 100
                
                zones.append(LiquidityZone(
                    type="buy_side",
                    price=round(avg_price, 2),
                    price_high=round(max(group) + tolerance, 2),
                    price_low=round(min(group), 2),
                    strength="strong" if touches >= 3 else "medium" if touches >= 2 else "weak",
                    touches=touches,
                    status="untested",
                    distance_percent=round(distance, 2)
                ))
        
        # Find sell-side liquidity (below current price)
        sell_side_lows = [sl for sl in swing_lows if sl.price < current_price]
        if sell_side_lows:
            groups = self._group_equal_levels([sl.price for sl in sell_side_lows], tolerance)
            for group in groups[:3]:
                avg_price = np.mean(group)
                touches = len(group)
                distance = ((current_price - avg_price) / current_price) * 100
                
                zones.append(LiquidityZone(
                    type="sell_side",
                    price=round(avg_price, 2),
                    price_high=round(max(group), 2),
                    price_low=round(min(group) - tolerance, 2),
                    strength="strong" if touches >= 3 else "medium" if touches >= 2 else "weak",
                    touches=touches,
                    status="untested",
                    distance_percent=round(distance, 2)
                ))
        
        # Sort by distance
        zones.sort(key=lambda z: abs(z.distance_percent))
        return zones[:6]  # Return closest 6 zones
    
    def _group_equal_levels(self, prices: List[float], tolerance: float) -> List[List[float]]:
        """Group prices that are within tolerance of each other"""
        if not prices:
            return []
        
        sorted_prices = sorted(prices)
        groups = [[sorted_prices[0]]]
        
        for price in sorted_prices[1:]:
            if abs(price - groups[-1][-1]) <= tolerance:
                groups[-1].append(price)
            else:
                groups.append([price])
        
        # Sort by group size (more touches = stronger liquidity)
        groups.sort(key=len, reverse=True)
        return groups
    
    # ==================== FAIR VALUE GAPS ====================
    def analyze_fair_value_gaps(self, df: pd.DataFrame, atr: pd.Series) -> List[FairValueGap]:
        """
        Detect Fair Value Gaps (imbalances):
        - Bullish FVG: candle[2].low > candle[0].high (gap up)
        - Bearish FVG: candle[2].high < candle[0].low (gap down)
        """
        fvgs = []
        min_size = atr.iloc[-1] * 0.5 if not pd.isna(atr.iloc[-1]) else df['close'].iloc[-1] * 0.002
        current_price = df['close'].iloc[-1]
        
        for i in range(2, len(df)):
            candle_0_high = df['high'].iloc[i-2]
            candle_0_low = df['low'].iloc[i-2]
            candle_2_high = df['high'].iloc[i]
            candle_2_low = df['low'].iloc[i]
            
            # Bullish FVG: Gap up
            if candle_2_low > candle_0_high:
                gap_size = candle_2_low - candle_0_high
                if gap_size >= min_size:
                    # Calculate fill percentage
                    gap_top = candle_2_low
                    gap_bottom = candle_0_high
                    
                    # Check how much price has filled this gap
                    future_lows = df['low'].iloc[i+1:].min() if i+1 < len(df) else gap_top
                    filled_amount = max(0, gap_top - max(future_lows, gap_bottom))
                    filled_percent = (filled_amount / gap_size) * 100 if gap_size > 0 else 0
                    
                    if filled_percent < 100:  # Only show unfilled or partially filled
                        ts = df.index[i]
                        ts_str = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts)
                        fvgs.append(FairValueGap(
                            type="bullish",
                            top=round(gap_top, 2),
                            bottom=round(gap_bottom, 2),
                            mid=round((gap_top + gap_bottom) / 2, 2),
                            size=round(gap_size, 2),
                            size_percent=round((gap_size / current_price) * 100, 3),
                            filled_percent=round(min(filled_percent, 100), 1),
                            timestamp=ts_str
                        ))
            
            # Bearish FVG: Gap down
            elif candle_2_high < candle_0_low:
                gap_size = candle_0_low - candle_2_high
                if gap_size >= min_size:
                    gap_top = candle_0_low
                    gap_bottom = candle_2_high
                    
                    future_highs = df['high'].iloc[i+1:].max() if i+1 < len(df) else gap_bottom
                    filled_amount = max(0, min(future_highs, gap_top) - gap_bottom)
                    filled_percent = (filled_amount / gap_size) * 100 if gap_size > 0 else 0
                    
                    if filled_percent < 100:
                        ts = df.index[i]
                        ts_str = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts)
                        fvgs.append(FairValueGap(
                            type="bearish",
                            top=round(gap_top, 2),
                            bottom=round(gap_bottom, 2),
                            mid=round((gap_top + gap_bottom) / 2, 2),
                            size=round(gap_size, 2),
                            size_percent=round((gap_size / current_price) * 100, 3),
                            filled_percent=round(min(filled_percent, 100), 1),
                            timestamp=ts_str
                        ))
        
        # Return most recent unfilled FVGs
        fvgs.sort(key=lambda x: x.filled_percent)
        return fvgs[:5]
    
    # ==================== ORDER BLOCKS ====================
    def analyze_order_blocks(self, df: pd.DataFrame, atr: pd.Series) -> List[OrderBlock]:
        """
        Detect Order Blocks:
        - Bullish OB: Last bearish candle before strong bullish impulse
        - Bearish OB: Last bullish candle before strong bearish impulse
        """
        swing_highs, swing_lows = self._find_swing_points(df)
        order_blocks = []
        current_price = df['close'].iloc[-1]
        
        # Find bullish order blocks (at swing lows)
        for swing_low in swing_lows[-10:]:
            i = swing_low.index
            if i < 2 or i >= len(df) - 5:
                continue
            
            # Check for strong bullish impulse after swing low
            future_high = df['high'].iloc[i+1:min(i+10, len(df))].max()
            impulse = future_high - swing_low.price
            current_atr = atr.iloc[i] if not pd.isna(atr.iloc[i]) else impulse / 2
            impulse_strength = impulse / current_atr if current_atr > 0 else 0
            
            if impulse_strength > 1.5:
                # Find last bearish candle before swing low
                ob_idx = i
                for j in range(i, max(i-5, 0), -1):
                    if df['close'].iloc[j] < df['open'].iloc[j]:  # Bearish candle
                        ob_idx = j
                        break
                
                ob_high = max(df['high'].iloc[ob_idx], df['open'].iloc[ob_idx])
                ob_low = min(df['low'].iloc[ob_idx], df['close'].iloc[ob_idx])
                
                # Check if mitigated
                mitigated = df['close'].iloc[ob_idx+1:].min() < ob_low if ob_idx+1 < len(df) else False
                
                if not mitigated and ob_low < current_price:  # Only unmitigated blocks below price
                    ts = df.index[ob_idx]
                    ts_str = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts)
                    order_blocks.append(OrderBlock(
                        type="bullish",
                        high=round(ob_high, 2),
                        low=round(ob_low, 2),
                        strength="strong" if impulse_strength > 2.5 else "medium" if impulse_strength > 2 else "weak",
                        impulse_strength=round(impulse_strength, 2),
                        mitigated=mitigated,
                        timestamp=ts_str
                    ))
        
        # Find bearish order blocks (at swing highs)
        for swing_high in swing_highs[-10:]:
            i = swing_high.index
            if i < 2 or i >= len(df) - 5:
                continue
            
            future_low = df['low'].iloc[i+1:min(i+10, len(df))].min()
            impulse = swing_high.price - future_low
            current_atr = atr.iloc[i] if not pd.isna(atr.iloc[i]) else impulse / 2
            impulse_strength = impulse / current_atr if current_atr > 0 else 0
            
            if impulse_strength > 1.5:
                ob_idx = i
                for j in range(i, max(i-5, 0), -1):
                    if df['close'].iloc[j] > df['open'].iloc[j]:  # Bullish candle
                        ob_idx = j
                        break
                
                ob_high = max(df['high'].iloc[ob_idx], df['open'].iloc[ob_idx])
                ob_low = min(df['low'].iloc[ob_idx], df['close'].iloc[ob_idx])
                
                mitigated = df['close'].iloc[ob_idx+1:].max() > ob_high if ob_idx+1 < len(df) else False
                
                if not mitigated and ob_high > current_price:
                    ts = df.index[ob_idx]
                    ts_str = ts.isoformat() if hasattr(ts, 'isoformat') else str(ts)
                    order_blocks.append(OrderBlock(
                        type="bearish",
                        high=round(ob_high, 2),
                        low=round(ob_low, 2),
                        strength="strong" if impulse_strength > 2.5 else "medium" if impulse_strength > 2 else "weak",
                        impulse_strength=round(impulse_strength, 2),
                        mitigated=mitigated,
                        timestamp=ts_str
                    ))
        
        # Sort by impulse strength
        order_blocks.sort(key=lambda x: x.impulse_strength, reverse=True)
        return order_blocks[:4]
    
    # ==================== PREMIUM/DISCOUNT ====================
    def analyze_premium_discount(self, df: pd.DataFrame, current_price: float) -> PremiumDiscountResult:
        """
        Calculate Premium/Discount zones using Fibonacci:
        - Premium: Above 50% (equilibrium)
        - Discount: Below 50%
        - OTE Zone: 62%-79% (optimal trade entry)
        """
        swing_highs, swing_lows = self._find_swing_points(df)
        
        if not swing_highs or not swing_lows:
            return None
        
        # Use most significant swing high/low
        swing_high = max(sh.price for sh in swing_highs[-5:])
        swing_low = min(sl.price for sl in swing_lows[-5:])
        
        if swing_high <= swing_low:
            return None
        
        range_size = swing_high - swing_low
        equilibrium = swing_low + (range_size * 0.5)
        
        # Calculate Fibonacci levels
        fib_levels = {
            "0%": round(swing_high, 2),
            "23.6%": round(swing_high - range_size * 0.236, 2),
            "38.2%": round(swing_high - range_size * 0.382, 2),
            "50%": round(equilibrium, 2),
            "61.8%": round(swing_high - range_size * 0.618, 2),
            "70.5%": round(swing_high - range_size * 0.705, 2),
            "79%": round(swing_high - range_size * 0.79, 2),
            "100%": round(swing_low, 2)
        }
        
        # Determine current zone
        position_percent = ((current_price - swing_low) / range_size) * 100 if range_size > 0 else 50
        
        if position_percent > 50:
            current_zone = "premium"
        elif position_percent < 50:
            current_zone = "discount"
        else:
            current_zone = "equilibrium"
        
        return PremiumDiscountResult(
            swing_high=round(swing_high, 2),
            swing_low=round(swing_low, 2),
            equilibrium=round(equilibrium, 2),
            current_price=round(current_price, 2),
            current_zone=current_zone,
            position_percent=round(position_percent, 1),
            ote_high=fib_levels["61.8%"],
            ote_low=fib_levels["79%"],
            fib_levels=fib_levels
        )


# Convenience function for API usage
def analyze_symbol(ohlc_data: List[Dict], current_price: float = None) -> Dict:
    """
    Main entry point for SMC analysis.
    
    Args:
        ohlc_data: List of dicts with keys: open, high, low, close, timestamp
        current_price: Optional current price override
    
    Returns:
        Complete SMC analysis result
    """
    # Convert to DataFrame
    df = pd.DataFrame(ohlc_data)
    
    # Ensure column names are lowercase
    df.columns = [c.lower() for c in df.columns]
    
    # Set timestamp as index if available
    if 'timestamp' in df.columns:
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df.set_index('timestamp', inplace=True)
    
    # Run analysis
    analyzer = SMCAnalyzer()
    return analyzer.analyze_all(df, current_price)
