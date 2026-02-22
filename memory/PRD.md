# WeTradeDaily - Product Requirements Document

## Overview
WeTradeDaily is an institutional-grade trading SaaS platform focused on Smart Money Concepts (SMC) analysis.

## Current Status: Learning Hub Feature Complete ✅

---

## Architecture

### Folder Structure
```
/app
├── backend/
│   ├── api/v1/
│   │   ├── middleware/     # Auth, rate limiting
│   │   ├── models/         # Pydantic models (user.py, broker.py, strategy_vault.py, etc.)
│   │   └── routes/         # API endpoints (auth.py, broker_xray.py, strategy_vault.py, etc.)
│   ├── core/               # Config, settings
│   ├── db/                 # MongoDB connection
│   ├── services/           # Business logic (smc_analyzer.py)
│   └── main.py             # FastAPI app
│
└── frontend/
    └── src/
        ├── components/
        │   ├── trade-room/         # Trade Room components
        │   ├── broker-xray/        # Broker X-Ray components
        │   │   ├── SuggestedBrokers.tsx   # Broker analysis & cost calculator
        │   │   ├── MyBrokerXRay.tsx       # MT5 connection & dashboard
        │   │   └── TradeCommunity.tsx     # Community feed
        │   ├── vault/              # Strategy Vault components
        │   │   ├── EnhancedRequestAccessModal.tsx  # Request access form
        │   │   ├── AlgoCard.tsx    # Strategy card component
        │   │   └── MetricCard.tsx  # Metric display component
        │   ├── auth/               # Auth components
        │   ├── landing/            # Landing page sections
        │   └── ui/                 # Shadcn components
        │
        ├── services/
        │   ├── mockData.ts         # Demo data service
        │   ├── api.ts              # API client
        │   ├── tradeRoom.ts        # Trade room API service
        │   ├── brokerXray.ts       # Broker X-Ray API service
        │   ├── strategyVault.ts    # Strategy Vault API service
        │   └── userAccounts.ts     # User accounts API service
        │
        ├── types/
        │   └── tradeRoom.ts        # TypeScript interfaces
        │
        ├── pages/
        │   ├── Index.tsx           # Landing page
        │   ├── DemoAuth.tsx        # Demo Login/Signup
        │   ├── TradeRoomV2.tsx     # Main trade room
        │   ├── BrokerXray.tsx      # Broker X-Ray page
        │   ├── StrategyWallEnhanced.tsx  # Strategy Vault page
        │   └── AdminPanel.tsx      # Admin dashboard
        │
        └── hooks/                  # Custom React hooks
```

---

## Test Reports
- **Backend Tests**: All passed (100%)
- **Frontend Tests**: All features verified working
- **Test Files**: 
  - `/app/backend/tests/test_broker_xray.py`
  - `/app/backend/tests/test_user_accounts.py`
  - `/app/backend/tests/test_strategy_vault.py`
- **Reports**: 
  - `/app/test_reports/iteration_1.json`
  - `/app/test_reports/iteration_2.json`
  - `/app/test_reports/iteration_3.json`
  - `/app/test_reports/iteration_4.json` (Learning Hub)

---

## Last Updated
- **Date**: February 22, 2026
- **Version**: 3.5.0
- **Status**: Learning Hub Feature Complete

## Recent Changes (v3.5.0)

### Learning Hub Feature (Complete)

#### Hero Section
- Course title "Master Smart Money Concepts"
- Overall progress stats (6 Modules, 33 Videos, % Complete)
- Progress bar with videos watched count
- Search functionality for filtering modules and videos

#### Module System (6 Modules)
1. **Market Structure Foundations** - 5 lessons, 24 min (100% complete)
2. **Break of Structure & MSS** - 6 lessons, 32 min (66% complete)
3. **Liquidity Concepts** - 7 lessons, 28 min (28% complete)
4. **Order Blocks Explained** - 8 lessons, 35 min (0% complete)
5. **Fair Value Gaps** - 4 lessons, 22 min (0% complete)
6. **Premium & Discount Theory** - 3 lessons, 18 min (Locked)

#### Video Cards
- Thumbnail images from Unsplash
- Duration badge (e.g., 4:32)
- Completion checkmark for watched videos
- Progress bar for partially watched
- Hover effect with play button overlay
- Locked state for premium modules

#### Full-Screen Video Player
- Title and duration display
- Close button (X) and Escape key support
- Center play/pause button with animations
- Progress bar with click-to-seek
- Volume toggle (mute/unmute)
- Fullscreen toggle
- Time display (current / total)
- Simulated playback (demo - no actual videos)

#### Mobile Responsiveness
- Responsive header with compact progress badge
- Stacked stats on mobile
- Single column video cards
- Full-screen player works on mobile
- Touch-optimized controls

### Sidebar Updates
- Removed "Soon" badge from Learning Hub
- Updated description to "SMC education & tutorials"
- Verified consistency across all pages

### Code Cleanup
- Deleted obsolete V1 files:
  - `pages/Auth.tsx` (replaced by DemoAuth.tsx)
  - `pages/TradeRoom.tsx` (replaced by TradeRoomV2.tsx)
  - `pages/StrategyWall.tsx` (replaced by StrategyWallEnhanced.tsx)
  - `components/trade-room/LightweightChart.tsx`

---

## Recent Changes (v3.4.0)

### Strategy Vault Feature (Complete)

#### Hero Section
- Animated grid background with glow effects
- IB-Verified Access badge
- Trust badges (No Custody, Verified Metrics, 15-Day License, MT5 Native)
- Real-time stats (5 strategies, 61% avg win rate, 100% IB verified, 15 license days)
- "Explore Strategies" CTA

#### 5 Strategy Cards
Each card displays:
- Strategy name and type (Liquidity Based, Mean Reversion, Trend Following, etc.)
- Risk badge (Low/Medium/High)
- 30D Return, Max Drawdown, Win Rate, Avg RR
- Market focus tags (Forex, Indices, Gold, Crypto)
- Execution type (Fully Automated, Semi-Automated)
- Minimum capital required
- "Request Access" button

#### Strategies Data
1. **Liquidity Breakout Pro** - Medium risk, +8.4% return, 63% win rate, ₹50k min
2. **Mean Reversion Alpha** - Low risk, +5.1% return, 71% win rate, ₹30k min
3. **Trend Momentum X** - High risk, +14.2% return, 48% win rate, ₹75k min
4. **Session Scalper V2** - Medium risk, +6.8% return, 58% win rate, ₹40k min
5. **Smart Structure Engine** - Low risk, +4.6% return, 67% win rate, ₹25k min

#### Request Access Modal
- Full Name, Email, Telegram ID (optional)
- Broker dropdown (FundingPips, FTMO, IC Markets, Exness, XM, Pepperstone, FP Markets, OctaFX, Other)
- Account Type (Demo/Live/Funded)
- Account Size, MT5/MT4 Account Number
- Screenshot upload (optional)
- Confirmation checkbox
- Animated success popup after submission

#### Compare Tab
- Side-by-side table with all strategies
- Columns: Algorithm, Risk, Return, Max DD, Win Rate, Sharpe, Avg RR, Min Capital
- Mobile-friendly card view on small screens

#### My Licenses Tab
- Active licenses with download button
- Days remaining progress bar
- Expired licenses with renew option
- License policy information

#### Admin Panel (/admin)
- Access Requests tab with search/filter
- Approve/Reject requests with notes
- Auto-create license on approval
- Licenses tab with revoke option

#### New API Endpoints
```
GET  /api/v1/strategy-vault/strategies           # Get all 5 strategies
GET  /api/v1/strategy-vault/strategies/{id}      # Get single strategy
GET  /api/v1/strategy-vault/stats                # Get vault statistics
POST /api/v1/strategy-vault/request-access       # Submit access request
GET  /api/v1/strategy-vault/my-requests          # Get user's requests
GET  /api/v1/strategy-vault/my-licenses          # Get user's licenses
POST /api/v1/strategy-vault/licenses/{id}/download  # Generate download link
GET  /api/v1/strategy-vault/admin/requests       # Admin: Get all requests
POST /api/v1/strategy-vault/admin/approve        # Admin: Approve/reject
POST /api/v1/strategy-vault/admin/revoke-license/{id}  # Admin: Revoke license
```

#### Database Collections
- `access_requests` - User access requests with verification status
- `licenses` - Active licenses tied to users/strategies
- `download_tokens` - Secure temporary download tokens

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

### Phase 3: Trade Room ✅
- **Mobile-first responsive design**
- **Three-panel layout** (Watchlist | Chart | Analysis)
- **Demo candlestick chart** (Canvas-based, performant)
- **Timeframe selector** (1m, 5m, 15m, 1H, 4H, 1D, 1W)
- **Bias indicator** (Bullish/Bearish/Neutral with strength)
- **Confidence score** (0-100% with visual gauge)
- **SMC Analysis Panels** (accordion-style)

### Phase 4: Broker X-Ray ✅ (NEW - Feb 22, 2026)

#### Overview
A comprehensive broker analysis and connection feature that helps traders:
1. Compare brokers with detailed trust scores and cost analysis
2. Connect their MT5/MT4 trading accounts
3. View community trade ideas and discussions

#### Suggested Brokers Tab
- **Broker Database**: 12 brokers with detailed information
  - IC Markets, Pepperstone, Exness, XM, FXTM, Zerodha, Angel One, OANDA, FxPro, AvaTrade, HFM, IG Markets
- **Trust Score Analysis** (0-100):
  - Regulation Tier (1-3)
  - Years Operating
  - Fund Segregation
  - Negative Balance Protection
  - Regulatory Actions
- **Cost Calculator**:
  - Account Size, Lot Size, Trades/Day, Days/Month
  - Spread, Commission, Slippage, Swap calculations
  - Monthly cost estimation
- **Strategy Survival Analysis**:
  - Win Rate, Risk:Reward, Trades/Month
  - Edge Before/After broker costs
  - Edge Erosion percentage
- **Capital Requirements**:
  - Margin Required
  - Min Safe Capital (2% risk rule)
  - Recommended Capital
- **Volatility Behavior**:
  - Normal/Worst/NFP Spread analysis
  - Stability Score
- **Risk Flags**:
  - High leverage warnings
  - Regulatory concerns
  - Spread spike alerts
- **Search & Filter**:
  - Search by broker name
  - Filter by tags (Forex, Crypto, Indian Markets, Low Spread, Scalping, etc.)

#### My Broker X-Ray Tab
- **MT5/MT4 Connection Form**:
  - Broker selection dropdown (API-populated)
  - Server selection (MT5/MT4 servers)
  - Account ID input
  - Investor password (read-only access)
  - Help section explaining the process
- **Trading Dashboard** (after connection):
  - Account Summary (Balance, Equity, Margin, Profit)
  - Trading Summary (Total trades, Win Rate, Net P/L)
  - Broker Charges Summary (Commission, Swap, % of profit)
  - Monthly Leakage Tracker (cost breakdown by month)
  - Trading Activity Stats
  - Behavior Snapshot (Win/Loss streaks, Holding times)
  - Alerts (High charges, Loss streaks, Symbol concentration)
- **Demo Mode**: Currently uses mock data (real MT5 integration requires MetaApi)

#### Trade Community Tab
- **Community Feed**:
  - Official WeTradeDaily posts (pinned)
  - User trade ideas with LONG/SHORT direction
  - Symbol tags, chart placeholders
  - Like and Upvote functionality
- **Trending Sections**:
  - Top Performing setups
  - Most Discussed Brokers
  - Highest Win Rate Setups
- **Mobile-friendly horizontal scroll** for trending

#### API Endpoints
```
GET  /api/v1/broker-xray/suggested           # List suggested brokers
GET  /api/v1/broker-xray/broker/{id}         # Get broker details
GET  /api/v1/broker-xray/servers/{id}        # Get MT5/MT4 servers
POST /api/v1/broker-xray/connect             # Connect MT5 account (DEMO)
GET  /api/v1/broker-xray/account/{id}/stats  # Get trading stats (DEMO)
GET  /api/v1/broker-xray/account/{id}/history # Get trade history (DEMO)
GET  /api/v1/broker-xray/community/feed      # Get community posts
POST /api/v1/broker-xray/community/post/{id}/like    # Like post
POST /api/v1/broker-xray/community/post/{id}/upvote  # Upvote post
```

---

## Mobile Responsiveness

### Breakpoints
- **Mobile** (< 768px): Stacked layout, slide-up panels
- **Tablet** (768px - 1024px): Horizontal scroll for lists
- **Desktop** (> 1024px): Full multi-panel layout

### Mobile Features
1. **Hamburger menu** for navigation
2. **Horizontal scroll** for broker cards, trending items
3. **Bottom sheet** for analysis panels
4. **Touch-optimized** buttons and controls

---

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Backend**: FastAPI, Python, Pydantic
- **Database**: MongoDB (Motor async driver)
- **Auth**: Demo Auth System (Supabase prepared for future)
- **UI**: Shadcn/ui components

---

## Upcoming Tasks (P0)
- [ ] Implement Real MT5/MT4 Connection via MetaApi
- [ ] Connect Google Auth to Backend (create real users in MongoDB)

## Upcoming Tasks (P1)
- [ ] Build out Dashboard page with real analytics
- [ ] Build out Performance Lab with trading metrics
- [ ] WebSocket integration for real-time data
- [ ] Connect to Binance US API for live prices
- [ ] Dynamic watchlist management (add/remove symbols)

## Future Tasks (P2-P3)
- [ ] OAuth providers (Google fully integrated with backend)
- [ ] Payment gateway (Razorpay)
- [ ] AI-powered market commentary
- [ ] Real-time community posting
- [ ] Strategy file watermarking for downloads
- [ ] Video content upload system for Learning Hub

---

## MOCKED APIs Notice

The following features use **demo/mock data**:

### MT5 Connection (Broker X-Ray)
- `POST /api/v1/broker-xray/connect` - Returns mock connection success
- `GET /api/v1/broker-xray/account/{id}/stats` - Returns mock trading statistics
- `GET /api/v1/broker-xray/account/{id}/history` - Returns mock trade history

**Real Implementation Requirement**: MetaApi (metaapi.cloud) setup needed for actual MT5/MT4 integration

### Trade Room Data
- OHLC chart data is generated mock data
- SMC analysis panels use calculated mock values

---

## Test Reports
- **Backend Tests**: 16/16 passed (100%) - User Accounts API
- **Frontend Tests**: All features verified working
- **Test Files**: 
  - `/app/backend/tests/test_broker_xray.py`
  - `/app/backend/tests/test_user_accounts.py`
- **Reports**: 
  - `/app/test_reports/iteration_1.json`
  - `/app/test_reports/iteration_2.json`

---

## Last Updated
- **Date**: February 22, 2026
- **Version**: 3.3.0
- **Status**: My Broker X-Ray Multi-Account Support Complete

## Recent Changes (v3.3.0)

### Backend Import Fix
- Fixed `ModuleNotFoundError` in `/app/backend/api/v1/routes/user_accounts.py`
- Changed `from db.mongodb import get_database` to `from core.database import get_database`

### My Broker X-Ray Enhancements (Complete)
1. **Multi-Account Support (Max 3 Accounts)**
   - Users can link up to 3 MT5/MT4 accounts
   - Accounts cannot be disconnected once linked
   - Account selector with visual indicators (1/3, 2/3, 3/3)

2. **Date Range Filtering**
   - 10 preset options: Today, Yesterday, This Week, Last Week, This Month, Last Month, This Quarter, YTD, Last 30 Days, Last 90 Days
   - Custom date range picker
   - API validates date ranges (max 365 days)

3. **Daily P/L & Leakage Tracker**
   - Daily breakdown table with: Date, Trades, W/L, Gross Profit, Gross Loss, Net P/L, Broker Cost, Win%
   - High cost days (>25% of profit) are highlighted with warnings
   - Only shows trading days (skips weekends with no trades)

4. **Enhanced Trading Activity Analytics**
   - Average trades per day
   - Most active day and hour
   - Most traded symbol
   - Total/Avg/Max/Min lot sizes
   - Session breakdown (Asian, London, NY)

5. **Behavior Snapshot**
   - Win/Loss streak tracking
   - Holding time analysis (overall, winners, losers)
   - Avg win/loss amounts
   - Profit factor and Risk:Reward ratio
   - Overtrading and revenge trade detection
   - Behavioral warnings based on patterns

### New API Endpoints
```
GET  /api/v1/user-accounts/profile/{user_id}        # Get/create user profile
POST /api/v1/user-accounts/link-account/{user_id}   # Link MT5 account (max 3)
GET  /api/v1/user-accounts/account-data/{account_id} # Get trading data with date filter
GET  /api/v1/user-accounts/date-presets             # Get date range presets
```

### MOCKED: MT5/MT4 Integration
- Connection form works but uses demo data
- Real integration requires MetaApi setup
- Demo banner displayed to users

---

## Previous Changes (v3.2.0)

### Sidebar Navigation Added to All Pages
- Dashboard, Broker X-Ray, Performance Lab, Learning Hub now all have consistent sidebar navigation
- Mobile-friendly with smooth slide-in animation
- Includes user profile card, main menu, quick actions, and sign out

### Broker X-Ray Enhanced
1. **Real CFD Broker Data for Indian Traders**
   - 11 brokers: IC Markets, Exness, XM, Pepperstone, FP Markets, FXTM, AvaTrade, HFM, FBS, OctaFX, FxPro
   - Removed Indian stock brokers (Zerodha, Angel One) - CFD only now
   - Real regulation info, trust scores, spreads, commissions
   - MT5/MT4 server lists for each broker

2. **Cost Calculator API**
   - `/api/v1/broker-xray/calculate-costs` endpoint
   - Real spread/commission/swap calculations
   - Monthly cost as % of account

3. **Strategy Edge Analysis API**
   - `/api/v1/broker-xray/strategy-analysis` endpoint
   - Calculates edge before/after broker costs
   - Edge erosion percentage
   - Breakeven win rate calculation
   - Strategy viability check

4. **Capital Requirements for Indian Traders**
   - `/api/v1/broker-xray/capital-requirements` endpoint
   - Starter/Comfortable/Professional levels
   - INR conversion (₹83 rate)
   - Realistic amounts for Indian retail traders

5. **Volatility Behavior Section**
   - Normal spread, Worst spread, NFP spread
   - Stability score (execution consistency)

6. **Risk Flags**
   - High leverage warnings
   - Regulation tier warnings
   - Stability warnings

7. **Removed**: Scaling Impact Check section (as requested)

### MT5 Connection Status
- Demo mode implemented
- Real integration requires MetaApi (metaapi.cloud) API token
- Server lists populated with real broker servers
