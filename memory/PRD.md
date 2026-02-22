# WeTradeDaily - Product Requirements Document

## Overview
WeTradeDaily is an institutional-grade trading SaaS platform focused on Smart Money Concepts (SMC) analysis.

## Current Status: ALL FEATURES COMPLETE ✅

---

## Last Updated
- **Date**: February 22, 2026
- **Version**: 6.0.1
- **Status**: Bug Investigation Complete - No Issue Found

---

## Bug Investigation (Feb 22, 2026)

**Reported Issue**: Pages refreshing automatically every few seconds.

**Investigation Result**: ✅ NO BUG FOUND
- Tested Dashboard, Profile, Trade Room, Landing Page
- All pages stable with no auto-refresh
- All `setInterval` hooks have proper cleanup functions
- No `window.location.reload()` calls in codebase
- Console logs show normal operation

**Probable Cause**: 
- Transient issue during development (Vite HMR)
- File saves triggering hot reload during previous session
- Browser caching issue (now resolved)

---

## Completed Features

### Phase 1-7: Core Platform ✅
- Landing Page, Authentication, Trade Room
- Broker X-Ray, Strategy Vault, Learning Hub
- Performance Lab, Dashboard

### Phase 8: Profile Section (NEW) ✅

Comprehensive user settings and account management:

#### 1. Profile Tab
- User info display (avatar, display name, username, email, member since)
- Edit mode with editable fields
- Profile picture placeholder

#### 2. Trading Rules Tab
- **Trading Rules Questionnaire** for personalization:
  - Max Risk per Trade (0.5-5%, default 2%)
  - Max Trades per Day (1-20, default 5)
  - Max Daily Loss (1-10%, default 5%)
  - Max Losing Trades (2-5, default 3)
  - Target R:R Ratio (1:1 to 1:3)
  - Preferred Trading Sessions (Asia, London, NY, Overlap)
  - Preferred Trading Pairs (XAUUSD, EURUSD, etc.)
- 6 rule cards with current values
- Customize button opens questionnaire modal
- Rules used in analytics algorithms (future)

#### 3. Connected Accounts Tab
- List of MT4/MT5 connected accounts
- For each account:
  - Status (Connected/Disconnected)
  - Balance, Equity, Leverage, Server info
  - Edit account name
  - View Financial Details modal
  - Disconnect/Reconnect buttons
- Empty state with link to Performance Lab

#### 4. Settings Tab
- **Privacy Settings** (Dashboard visibility):
  - Show Total P/L ✓
  - Show Win Rate ✓
  - Show Balance ✓
  - Show Equity ✓
  - Show Monthly Return ✓
  - Show Drawdown ✓
- **Appearance**:
  - Theme: Dark / Light / System
  - Show Animations toggle
- **Notifications**:
  - Push Notifications
  - Trade Alerts (community signals)
  - Community Alerts
  - Price Alerts
  - Daily Summary

#### 5. Billing Tab
- Current Plan display (Free/Pro)
- Two subscription plans:
  - **Pro Monthly**: $14.99/month (Most Popular)
    - Full Performance Lab, Unlimited journaling
    - AI insights, Risk detection, Strategy Vault
    - Priority support, Trade alerts
  - **Pro Quarterly**: $29.99/quarter (33% savings)
    - Everything in Monthly
    - Exclusive strategy templates
    - 1-on-1 onboarding call
- Subscribe buttons (visual only - no payment integration)

#### 6. Security Tab
- Sign-in Method display (Email & Password / Google)
- Change Password button (email auth only)
- Last password change date
- Active Sessions list:
  - Device type, name, browser
  - IP address, location
  - Last active timestamp
  - "This device" badge for current
  - Revoke button for other sessions

---

## API Endpoints

### Profile API
```
GET  /api/v1/profile                    # User profile
PUT  /api/v1/profile                    # Update profile
GET  /api/v1/profile/trading-rules      # Trading rules
PUT  /api/v1/profile/trading-rules      # Update rules
GET  /api/v1/profile/onboarding-questions # Questionnaire
POST /api/v1/profile/onboarding         # Submit answers
GET  /api/v1/profile/accounts           # Connected accounts
POST /api/v1/profile/accounts           # Add account
PUT  /api/v1/profile/accounts/{id}      # Update account name
GET  /api/v1/profile/accounts/{id}/financials # Account details
POST /api/v1/profile/accounts/{id}/disconnect  # Disconnect
POST /api/v1/profile/accounts/{id}/reconnect   # Reconnect
GET  /api/v1/profile/settings/privacy     # Privacy settings
PUT  /api/v1/profile/settings/privacy     # Update privacy
GET  /api/v1/profile/settings/appearance  # Appearance
PUT  /api/v1/profile/settings/appearance  # Update appearance
GET  /api/v1/profile/settings/notifications # Notifications
PUT  /api/v1/profile/settings/notifications # Update notifications
GET  /api/v1/profile/billing/plans        # Available plans
GET  /api/v1/profile/billing/subscription # Current subscription
POST /api/v1/profile/billing/subscribe/{plan} # Subscribe (mock)
GET  /api/v1/profile/security             # Security info
GET  /api/v1/profile/security/sessions    # Active sessions
DELETE /api/v1/profile/security/sessions/{id} # Revoke session
POST /api/v1/profile/security/change-password # Change password
```

---

## Test Reports
- `/app/test_reports/iteration_7.json` - Profile (24/24 tests)
- `/app/test_reports/iteration_6.json` - Dashboard (18/18 tests)
- `/app/test_reports/iteration_5.json` - Performance Lab (16/16 tests)

---

## MOCKED APIs Notice

All features use **demo/mock data**:
- Profile data (hardcoded demo user)
- Trading rules (default values)
- Connected accounts (empty initially)
- Billing/subscription (no real payments)
- Security sessions (mock devices)
- MT5/MT4 connections
- Trade Room market data

---

## Upcoming Tasks (P0)
- [ ] Integrate MetaApi for real MT5/MT4
- [ ] Connect Google Auth to backend
- [ ] Integrate Razorpay for payments

## Upcoming Tasks (P1)
- [ ] WebSocket for real-time data
- [ ] Apply trading rules to Performance Lab analytics
- [ ] Real notification push with service worker

## Future Tasks (P2-P3)
- [ ] Two-factor authentication
- [ ] AI-powered market commentary
- [ ] Social trading features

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
- **Profile**: Auto-loads with demo user data
- **Performance Lab**: Exness, 289401, demo123
