# WeTradeDaily - Product Requirements Document

## Overview
WeTradeDaily is an institutional-grade trading SaaS platform focused on Smart Money Concepts (SMC) analysis.

## Current Status: ALL VERTICALS COMPLETE ✅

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
│   │       ├── auth.py
│   │       ├── broker_xray.py
│   │       ├── strategy_vault.py
│   │       ├── performance_lab.py
│   │       └── dashboard.py        # NEW
│   ├── core/               # Config, settings
│   ├── db/                 # MongoDB connection
│   └── main.py             # FastAPI app
│
└── frontend/
    └── src/
        ├── components/
        │   ├── trade-room/
        │   ├── broker-xray/
        │   ├── vault/
        │   ├── performance-lab/
        │   ├── landing/
        │   └── ui/                 # Shadcn components
        ├── services/
        │   ├── dashboard.ts        # NEW
        │   ├── performanceLab.ts
        │   └── ...
        └── pages/
            ├── Dashboard.tsx       # NEW - Bloomberg-themed hub
            ├── TradeRoomV2.tsx
            ├── BrokerXRay.tsx
            ├── StrategyWall.tsx
            ├── PerformanceLab.tsx
            └── LearningHub.tsx
```

---

## Last Updated
- **Date**: February 22, 2026
- **Version**: 5.0.0
- **Status**: All Features Complete

---

## Completed Features

### Phase 1: Landing Page ✅
- Hero section with CTA
- Feature highlights, Pricing, Testimonials, FAQ

### Phase 2: Authentication ✅
- Demo Auth System
- Google OAuth simulation
- "Try Demo Instantly" button

### Phase 3: Trade Room ✅
- Mobile-first responsive design
- Three-panel layout
- Demo candlestick chart
- SMC Analysis Panels

### Phase 4: Broker X-Ray ✅
- 12 brokers with trust scores
- Cost calculator & strategy survival
- MT5/MT4 connection form (MOCKED)
- Trade Community feed

### Phase 5: Strategy Vault ✅
- 5 strategy cards with metrics
- Request Access modal
- My Licenses tab
- Admin panel

### Phase 6: Learning Hub ✅
- 6 modules with video lessons
- Progress tracking
- Full-screen video player

### Phase 7: Performance Lab ✅
- MT5 account connection (MOCKED)
- Overview dashboard with metrics
- Risk Engine with behavior detection
- Trade Journal with split-view
- AI Performance Insights

### Phase 8: Dashboard (NEW) ✅
Bloomberg-themed central command center:
- **Market Ticker Bar**: Scrolling live prices (XAUUSD, EURUSD, BTCUSD, etc.)
- **Greeting Header**: Time-based greeting with live date/time
- **Account Summary**: Balance, Equity, Broker info, Account type badge
- **Quick Stats**: Today's P/L, Win Rate, Open Trades, Risk Score
- **Mini Performance Chart**: Weekly equity curve with Recharts
- **Feature Cards**: 
  - Trade Room (Charts & SMC Analysis)
  - Performance Lab (Journal & Risk Intel)
  - Broker X-Ray (Compare & Connect)
  - Strategy Vault (Algo Strategies)
  - Learning Hub (SMC Education)
- **Recent Activity Feed**: Trades, Journal entries, Lessons, Strategy approvals
- All cards clickable → Navigate to respective pages

---

## API Endpoints

### Dashboard API (NEW)
```
GET /api/v1/dashboard              # All dashboard data
GET /api/v1/dashboard/market-tickers  # Live price tickers
GET /api/v1/dashboard/quick-stats     # Quick stat cards
GET /api/v1/dashboard/recent-activity # Activity feed
```

### Performance Lab API
```
POST /api/v1/performance-lab/connect
GET  /api/v1/performance-lab/overview
GET  /api/v1/performance-lab/risk
GET  /api/v1/performance-lab/trades
POST /api/v1/performance-lab/journal
GET  /api/v1/performance-lab/insights
```

---

## MOCKED APIs Notice

All features use **demo/mock data**:
- Dashboard data (all endpoints)
- MT5 account connection
- Trade Room market data
- Performance Lab metrics

---

## Test Reports
- `/app/test_reports/iteration_6.json` - Dashboard (18/18 tests)
- `/app/test_reports/iteration_5.json` - Performance Lab (16/16 tests)

---

## Upcoming Tasks (P0)
- [ ] Integrate MetaApi for real MT5/MT4 connection
- [ ] Connect Google Auth to backend

## Upcoming Tasks (P1)
- [ ] WebSocket integration for real-time data
- [ ] Live market data from Binance/exchanges
- [ ] Dynamic watchlist management

## Future Tasks (P2-P3)
- [ ] Payment gateway (Razorpay)
- [ ] AI-powered market commentary
- [ ] Real-time community posting
- [ ] Strategy file watermarking

---

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, Recharts
- **Backend**: FastAPI, Python, Pydantic
- **Database**: MongoDB (Motor async driver)
- **Auth**: Demo Auth System
- **UI**: Shadcn/ui components

---

## Credentials for Testing
- **Demo Login**: Click "Try Demo Instantly"
- **Dashboard**: Auto-loads with mock data
- **Performance Lab**: Connect with Exness, Account: 289401, Password: demo123
