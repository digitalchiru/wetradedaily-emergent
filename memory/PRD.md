# WeTradeDaily - Product Requirements Document

## Overview
WeTradeDaily is an institutional-grade trading SaaS platform focused on Smart Money Concepts (SMC) analysis.

## Current Status: Performance Lab Feature Complete ✅

---

## Architecture

### Folder Structure
```
/app
├── backend/
│   ├── api/v1/
│   │   ├── middleware/     # Auth, rate limiting
│   │   ├── models/         # Pydantic models (user.py, broker.py, strategy_vault.py, performance_lab.py)
│   │   └── routes/         # API endpoints (auth.py, broker_xray.py, strategy_vault.py, performance_lab.py)
│   ├── core/               # Config, settings
│   ├── db/                 # MongoDB connection
│   ├── services/           # Business logic
│   └── main.py             # FastAPI app
│
└── frontend/
    └── src/
        ├── components/
        │   ├── trade-room/         # Trade Room components
        │   ├── broker-xray/        # Broker X-Ray components
        │   ├── vault/              # Strategy Vault components
        │   ├── performance-lab/    # Performance Lab components
        │   │   ├── AccountSync.tsx         # MT5 connection form
        │   │   ├── PerformanceDashboard.tsx # Overview metrics & equity curve
        │   │   ├── RiskAnalytics.tsx       # Risk engine & behavior detection
        │   │   ├── TradeJournal.tsx        # Split-view trade journaling
        │   │   └── AIInsights.tsx          # Consistency grade & insights
        │   ├── landing/            # Landing page sections
        │   └── ui/                 # Shadcn components
        │
        ├── services/
        │   ├── performanceLab.ts   # Performance Lab API service (NEW)
        │   ├── mockData.ts         # Demo data service
        │   ├── api.ts              # API client
        │   └── ...
        │
        ├── data/
        │   └── performanceLabData.ts # Performance Lab types & mock data
        │
        └── pages/
            ├── PerformanceLab.tsx  # Full Performance Lab page
            └── ...
```

---

## Last Updated
- **Date**: February 22, 2026
- **Version**: 4.0.0
- **Status**: Performance Lab Feature Complete

---

## Recent Changes (v4.0.0)

### Performance Lab Feature (Complete) ✅

Full Trading Journal & Risk Intelligence System

#### Section 1: MT5 Account Integration
- Connect form with broker selection (8 brokers supported)
- Account ID and Investor Password inputs
- Connection status card with balance, equity, type, health
- Last synced indicator with manual refresh button
- Read-only access note for user trust

#### Section 2: Overview Dashboard
- 8 metric cards in responsive grid:
  - Total Return %
  - Monthly Return %
  - Max Drawdown %
  - Current Drawdown %
  - Win Rate %
  - Profit Factor
  - Average R:R
  - Total Trades
- Equity & Balance Curve chart with Recharts
- Green gradient fill for equity, dashed line for balance
- Responsive tooltip on hover

#### Section 3: Risk Engine
- Risk Stability Score (0-100) with gradient progress bar
- Recommendation text based on score
- 6 risk metric cards:
  - Risk Per Trade % (Target: < 2%)
  - Lot Consistency (Target: > 70)
  - Consecutive Losses (Target: < 5)
  - Largest Single Loss % (Target: < 5%)
  - Margin Usage % (Target: < 50%)
  - Overleveraging Flag

#### Section 4: Behavior Detection
- 4 behavior flags with status indicators:
  - Martingale Pattern
  - Revenge Trading
  - Overtrading
  - Lot Spike
- Color-coded: Green (Clear), Yellow (Warning), Red (Detected)

#### Section 5: Trading Journal
- Split-view layout (Desktop: side-by-side, Mobile: stack with back button)
- Left panel: Scrollable trade list with filters (All/Journaled/Pending)
- Trade cards showing symbol, direction, P&L, date, status badge
- Right panel: Journal entry form with:
  - Trade header with Winner/Loser badge
  - Entry/Exit/P&L summary bar
  - Pre-Trade Checklist (5 checkboxes)
  - Pre-Market Analysis textarea
  - Post-Trade Review textarea
  - Emotions During Trade textarea
  - Lesson Learned textarea
  - Trade Rating slider (1-5)
  - Save Journal Entry button

#### Section 6: AI Performance Insights
- Consistency Grade card with letter grade (A-F)
- Monthly consistency progress bar
- 4 metrics: Positive Weeks, Negative Weeks, Best Month, Worst Month
- AI Performance Insights cards with 4 types:
  - Success (green) - Strengths
  - Warning (yellow) - Caution areas
  - Danger (red) - Risk alerts
  - Info (blue) - Tips

#### Tab Navigation
- 4 tabs: Overview | Risk | Journal | Insights
- Icon-only on mobile, full labels on desktop
- Active tab highlighted with primary color

#### Mobile Responsiveness
- Mobile-first design (375px tested)
- 2-column grid for metrics on mobile
- Full-width cards stacked vertically
- Trade journal: list view only on mobile, detail opens with back button
- Tab icons adapt to screen size

#### API Endpoints (All MOCKED for demo)
```
POST /api/v1/performance-lab/connect    # Connect MT5 account
GET  /api/v1/performance-lab/account    # Get connected account
POST /api/v1/performance-lab/sync       # Manual sync
GET  /api/v1/performance-lab/overview   # Metrics & equity curve
GET  /api/v1/performance-lab/risk       # Risk score & behavior flags
GET  /api/v1/performance-lab/trades     # Paginated trade list
GET  /api/v1/performance-lab/trades/{id} # Single trade
POST /api/v1/performance-lab/journal    # Save journal entry
GET  /api/v1/performance-lab/journal/{trade_id} # Get journal
GET  /api/v1/performance-lab/insights   # Consistency & AI insights
GET  /api/v1/performance-lab/brokers    # Supported brokers
GET  /api/v1/performance-lab/checklist-items # Default checklist
GET  /api/v1/performance-lab/full       # All data in one request
```

---

## Test Reports
- **Backend Tests**: All passed (100%)
- **Frontend Tests**: All features verified working
- **Test Files**: 
  - `/app/backend/tests/test_performance_lab.py`
  - `/app/backend/tests/test_broker_xray.py`
  - `/app/backend/tests/test_user_accounts.py`
  - `/app/backend/tests/test_strategy_vault.py`
- **Reports**: 
  - `/app/test_reports/iteration_5.json` (Performance Lab - 16/16 backend tests)
  - `/app/test_reports/iteration_4.json` (Learning Hub)

---

## Completed Features

### Phase 1: Landing Page ✅
- Hero section with CTA
- Feature highlights, Pricing, Testimonials, FAQ
- Risk disclaimer footer

### Phase 2: Authentication ✅
- Demo Auth System (instant access)
- Email/password login (demo credentials)
- Google OAuth simulation
- "Try Demo Instantly" button

### Phase 3: Trade Room ✅
- Mobile-first responsive design
- Three-panel layout (Watchlist | Chart | Analysis)
- Demo candlestick chart
- SMC Analysis Panels

### Phase 4: Broker X-Ray ✅
- 12 brokers with trust scores
- Cost calculator & strategy survival analysis
- MT5/MT4 connection form (MOCKED)
- Trade Community feed

### Phase 5: Strategy Vault ✅
- 5 strategy cards with metrics
- Request Access modal
- My Licenses tab
- Admin panel for approvals

### Phase 6: Learning Hub ✅
- 6 modules with video lessons
- Progress tracking
- Full-screen video player

### Phase 7: Performance Lab ✅ (NEW)
- MT5 account connection (MOCKED)
- Overview dashboard with metrics
- Risk Engine with behavior detection
- Trade Journal with split-view
- AI Performance Insights

---

## MOCKED APIs Notice

The following features use **demo/mock data**:

### Performance Lab (MOCKED)
- `POST /api/v1/performance-lab/connect` - Returns mock account
- `GET /api/v1/performance-lab/overview` - Returns mock metrics
- `GET /api/v1/performance-lab/risk` - Returns mock risk analysis
- `GET /api/v1/performance-lab/trades` - Returns 50 mock trades
- `GET /api/v1/performance-lab/insights` - Returns mock AI insights

### MT5 Connection (MOCKED)
- Real implementation requires MetaApi (metaapi.cloud)

### Trade Room Data (MOCKED)
- OHLC chart data is generated mock data
- SMC analysis panels use calculated mock values

---

## Upcoming Tasks (P0)
- [ ] Implement Real MT5/MT4 Connection via MetaApi
- [ ] Connect Google Auth to Backend (create real users in MongoDB)

## Upcoming Tasks (P1)
- [ ] Build out Dashboard page with real analytics
- [ ] WebSocket integration for real-time data
- [ ] Connect to Binance US API for live prices
- [ ] Dynamic watchlist management

## Future Tasks (P2-P3)
- [ ] Payment gateway (Razorpay)
- [ ] AI-powered market commentary
- [ ] Real-time community posting
- [ ] Strategy file watermarking
- [ ] Video content upload for Learning Hub

---

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Backend**: FastAPI, Python, Pydantic
- **Database**: MongoDB (Motor async driver)
- **Auth**: Demo Auth System
- **UI**: Shadcn/ui components
- **Charts**: Recharts

---

## Credentials for Testing
- **Demo Login**: Click "Try Demo Instantly" on auth page
- **Performance Lab**: Connect with Exness, Account: 289401, Password: demo123
