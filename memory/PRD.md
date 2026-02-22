# WeTradeDaily - Product Requirements Document

## Overview
WeTradeDaily is an institutional-grade trading SaaS platform focused on Smart Money Concepts (SMC) analysis.

## Current Status: Trade Room MVP Complete ✅

---

## Architecture

### Folder Structure
```
/app
├── backend/
│   ├── api/v1/
│   │   ├── middleware/     # Auth, rate limiting
│   │   ├── models/         # Pydantic models
│   │   └── routes/         # API endpoints
│   ├── core/               # Config, settings
│   ├── db/                 # MongoDB connection
│   ├── services/           # Business logic (smc_analyzer.py)
│   └── main.py             # FastAPI app
│
└── frontend/
    └── src/
        ├── components/
        │   ├── trade-room/
        │   │   ├── BiasIndicator.tsx       # Bullish/Bearish/Neutral display
        │   │   ├── ConfidenceScore.tsx     # AI confidence gauge
        │   │   ├── DemoChart.tsx           # Canvas-based candlestick chart
        │   │   ├── MobileWatchlist.tsx     # Responsive watchlist
        │   │   ├── SMCPanels.tsx           # Accordion SMC analysis panels
        │   │   ├── TimeframeSelector.tsx   # Timeframe selection
        │   │   └── index.ts                # Component exports
        │   ├── auth/                       # Auth components
        │   ├── landing/                    # Landing page sections
        │   └── ui/                         # Shadcn components
        │
        ├── services/
        │   ├── mockData.ts                 # Demo data service
        │   ├── api.ts                      # API client
        │   └── tradeRoom.ts                # Trade room API service
        │
        ├── types/
        │   └── tradeRoom.ts                # TypeScript interfaces
        │
        ├── pages/
        │   ├── Index.tsx                   # Landing page
        │   ├── Auth.tsx                    # Login/Signup
        │   ├── TradeRoomV2.tsx             # Main trade room (current)
        │   └── ...other pages
        │
        └── hooks/                          # Custom React hooks
```

### Component Hierarchy
```
TradeRoomV2 (Page)
├── Header
│   ├── Logo
│   ├── Symbol & Price Display
│   ├── TimeframeSelector
│   ├── BiasIndicator
│   ├── ConfidenceScore
│   └── Action Buttons (Refresh, Settings)
│
├── Left Panel (Watchlist)
│   └── MobileWatchlist
│       ├── Search & Filter
│       ├── Favorites Toggle
│       └── WatchlistRow[] (per symbol)
│
├── Center Panel (Chart)
│   └── DemoChart
│       ├── Canvas (candlesticks + volume)
│       ├── Price axis
│       ├── Time axis
│       └── Current price line
│
└── Right Panel (SMC Analysis)
    └── SMCPanels
        ├── MarketStructurePanel
        ├── LiquidityZonesPanel
        ├── FairValueGapsPanel
        ├── OrderBlocksPanel
        ├── PremiumDiscountPanel
        └── RiskModelPanel
```

### Service Layer Structure
```typescript
// services/mockData.ts
getMockOHLC(symbol, timeframe, limit)    → OHLCCandle[]
getMockWatchlist()                        → WatchlistItem[]
getMockSMCAnalysis(symbol, timeframe)    → SMCAnalysis
getMockPrice(symbol)                      → number

// services/tradeRoom.ts (for real API)
tradeRoomService.getOHLC(symbol, tf, limit)
tradeRoomService.getSMCAnalysis(symbol, tf)
```

---

## Features Implemented

### Phase 1: Landing Page ✅
- Hero section with CTA
- Feature highlights
- Pricing section
- Testimonials
- FAQ
- Risk disclaimer footer

### Phase 2: Authentication ✅
- **Demo Auth System** (instant access without external dependencies)
- Email/password login (demo credentials: demo@wetradedaily.com / demo123)
- **Google OAuth simulation** (instant demo login)
- **"Try Demo Instantly"** button for zero-friction access
- Session persistence via localStorage
- User roles (admin, paid_user, free_user)
- Subscription status (active, trial, expired)

### Phase 3: Trade Room ✅
- **Mobile-first responsive design**
- **Three-panel layout** (Watchlist | Chart | Analysis)
- **Demo candlestick chart** (Canvas-based, performant)
- **Timeframe selector** (1m, 5m, 15m, 1H, 4H, 1D, 1W)
- **Bias indicator** (Bullish/Bearish/Neutral with strength)
- **Confidence score** (0-100% with visual gauge)
- **SMC Analysis Panels** (accordion-style):
  - Market Structure (trend, HH/HL, BOS/CHoCH)
  - Liquidity Zones (buy-side/sell-side with strength)
  - Fair Value Gaps (filled percentage, age)
  - Order Blocks (active/mitigated)
  - Premium/Discount (zone visualization)
  - Risk Model (Entry, SL, TP, R:R ratio)

---

## Mobile Responsiveness

### Breakpoints
- **Mobile** (< 768px): Stacked layout, slide-up analysis panel
- **Tablet** (768px - 1024px): Horizontal watchlist, hidden side panels
- **Desktop** (> 1024px): Full 3-panel layout

### Mobile Features
1. **Hamburger menu** for full watchlist access
2. **Horizontal scroll watchlist** for quick symbol switching
3. **Bottom sheet** for SMC analysis (slide up)
4. **Touch-optimized** buttons and controls
5. **Collapsed/expanded states** for space efficiency

---

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Backend**: FastAPI, Python, Pydantic
- **Database**: MongoDB (Motor async driver)
- **Auth**: Supabase (JWT)
- **UI**: Shadcn/ui components

---

## Upcoming Tasks (P1)
- [ ] WebSocket integration for real-time data
- [ ] Connect to Binance US API for live prices
- [ ] Dynamic watchlist management (add/remove symbols)
- [ ] Re-enable protected routes for Trade Room

## Future Tasks (P2-P3)
- [ ] OAuth providers (Google fully integrated)
- [ ] Payment gateway (Razorpay)
- [ ] AI-powered market commentary
- [ ] Broker X-Ray feature
- [ ] Strategy Vault
- [ ] Performance Lab
- [ ] Learning Hub

---

## Architecture Ready For

### WebSocket Integration
```typescript
// Future: services/websocket.ts
class WebSocketService {
  connect(symbols: string[])
  subscribe(symbol: string, callback: (data) => void)
  unsubscribe(symbol: string)
}
```

### Real Data Integration
- Mock data service mirrors real API response structure
- Simple swap from `getMockOHLC` to `tradeRoomService.getOHLC`
- Type definitions ready for all data shapes

### AI Overlays
- Analysis panels structured for AI commentary
- Confidence score ready for ML integration
- Bias calculation pluggable with AI model

---

## Last Updated
- **Date**: February 22, 2026
- **Version**: 2.0.0
- **Status**: Trade Room MVP Complete
