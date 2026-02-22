

# Trade Room Page

A new `/trade-room` page replicating the crypto trading dashboard from the reference site. The layout is a three-column design: watchlist sidebar (left), TradingView chart (center), and Smart Money analysis panels (right), with a top ticker bar.

## Layout Overview

```text
+----------------------------------------------------------+
| Ticker Bar (scrolling crypto prices)                     |
+----------+----------------------------+------------------+
| Watchlist | Asset Selector + Timeframe | Market Structure |
| Sidebar   |                            | Bias Score       |
|           | TradingView Chart Widget   |                  |
| BTCUSDT   | (embedded iframe)          | Liquidity Map    |
| ETHUSDT   |                            | Level Table      |
| SOLUSDT   |                            |                  |
| XRPUSDT   |                            | Institutional    |
| AAVEUSDT  |                            | Zones            |
| DOGEUSDT  |                            |                  |
|           |                            | Fair Value Gaps  |
|           |                            |                  |
|           |                            | Premium/Discount |
+----------+----------------------------+------------------+
```

## Components to Create

### 1. Trade Room Page (`src/pages/TradeRoom.tsx`)
- Main layout container with the three-column grid
- State management for selected asset and timeframe

### 2. Ticker Bar (`src/components/trade-room/TickerBar.tsx`)
- Horizontally scrolling bar at the top showing crypto pairs with price changes
- Green for positive, red for negative changes
- Auto-scrolling animation

### 3. Watchlist Sidebar (`src/components/trade-room/WatchlistSidebar.tsx`)
- Search input for filtering assets
- List of crypto pairs showing:
  - Pair name and percentage change
  - Trend direction (Bullish/Bearish/Neutral) with score
  - Liquidity percentage with strength indicator (Strong/Moderate/Weak)
  - Color-coded progress bar (green for bullish, red for bearish)
- Clicking a pair updates the selected asset

### 4. Chart Area (`src/components/trade-room/ChartArea.tsx`)
- Asset selector bar with timeframe buttons (1m, 5m, 15m, 1H, 4H, 1D)
- Smart Money context badges (Trend, Liq, Mom, Session, Vol)
- Embedded TradingView Advanced Chart widget via iframe
- The widget URL will use `https://www.tradingview.com/widgetembed/` with the selected symbol and timeframe

### 5. SMC Analysis Panel (`src/components/trade-room/SMCAnalysisPanel.tsx`)
- Scrollable right sidebar containing all analysis sections

### 6. Market Structure Card (`src/components/trade-room/MarketStructure.tsx`)
- Bullish/Bearish label with colored indicator
- Bias Score (e.g., 4/5) with dot indicators
- BOS (Break of Structure) status message

### 7. Liquidity Map Card (`src/components/trade-room/LiquidityMap.tsx`)
- Nearest Above/Below price levels with EQH/EQL labels and percentage
- Table with columns: Level, Price, Status (with colored dot indicators)
- Shows LON H, Asia H, EQH entries

### 8. Institutional Zones Card (`src/components/trade-room/InstitutionalZones.tsx`)
- Order Block detection status (bullish/bearish OB messages)

### 9. Fair Value Gaps Card (`src/components/trade-room/FairValueGaps.tsx`)
- Active count badge
- Cards for each FVG showing: Top, Bottom, Mid prices, Size %, Filled %
- Color-coded (Bearish = red label, Bullish = green label)
- Filled percentage bar

### 10. Premium/Discount Card (`src/components/trade-room/PremiumDiscount.tsx`)
- Zone label (Premium/Discount)
- Swing High, Swing Low, Equilibrium, OTE Zone values
- Position percentage and distance from equilibrium

## Routing

- Add `/trade-room` route in `App.tsx`

## Data Approach

All data will be static/mock for now, structured in a data file (`src/data/tradeRoomData.ts`) so it can easily be replaced with live API data later.

## Technical Details

- Uses the existing dark theme and glass-card styling from `index.css`
- TradingView widget embedded as an iframe using their free widget embed URL
- Responsive: on smaller screens, the sidebars collapse or stack vertically
- The watchlist sidebar and SMC panel use `ScrollArea` for overflow
- Timeframe buttons use the existing `Button` component with variant toggling
- All cards use the existing `Card` component with the glass-card utility class
- Ticker bar uses CSS animation for smooth horizontal scrolling

