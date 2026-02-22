"""
Public Documentation API
Provides comprehensive product documentation for AI crawlers and developers
"""

from fastapi import APIRouter
from fastapi.responses import HTMLResponse, PlainTextResponse
from datetime import datetime, timezone

docs_router = APIRouter(prefix="/api", tags=["Documentation"])

PRODUCT_DOCUMENTATION = """
# WeTradeDaily - Complete Product Documentation

## Overview
WeTradeDaily is an institutional-grade trading SaaS platform focused on Smart Money Concepts (SMC) analysis. It provides real-time market data, advanced charting, and AI-powered trade analysis for forex, crypto, and stock traders.

**Live URL**: https://trade-daily-report.preview.emergentagent.com
**Version**: 8.0.0
**Last Updated**: February 2026

---

## Core Features

### 1. Real-Time Market Data Engine
- **Twelve Data Integration**: Live forex and stock prices
- **Supported Markets**: 
  - Forex: EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CAD, XAU/USD (Gold)
  - Crypto: BTC/USD, ETH/USD
  - Stocks: AAPL, GOOGL, MSFT, TSLA, AMZN, META, NVDA
- **Data Types**: Real-time ticks, historical OHLCV candles, 24h statistics
- **Caching**: Redis-based caching with 60-second TTL

### 2. Smart Money Concepts (SMC) Analysis Engine
Server-side calculations for institutional trading patterns:
- **Market Structure Detection**: Higher Highs (HH), Higher Lows (HL), Lower Highs (LH), Lower Lows (LL)
- **Break of Structure (BOS)**: Detects when price breaks key levels
- **Change of Character (CHoCH)**: Identifies trend reversals
- **Fair Value Gaps (FVG)**: Bullish and bearish imbalances
- **Liquidity Zones**: Buy-side and sell-side liquidity pools
- **Premium/Discount Zones**: Institutional entry areas
- **Swing Point Detection**: Automated swing high/low identification

### 3. Authentication System
- **Google OAuth**: Emergent-managed OAuth 2.0 authentication
- **Two-Factor Authentication (2FA)**: TOTP-based with QR code setup
- **Session Management**: Device tracking, IP logging, session revocation
- **Role-Based Access Control (RBAC)**: User, Pro, Admin roles
- **Activity Logging**: Full audit trail

### 4. WebSocket Infrastructure
- **Real-Time Data Broadcasting**: Live candle and tick updates
- **Notification System**: Price alerts, structure alerts, liquidity alerts
- **Connection Manager**: Multi-client support with topic subscriptions

### 5. User Features
- **Price Alerts**: Set alerts for specific price levels
- **Watchlist**: Customizable symbol watchlist
- **Trading Rules**: Personal risk management rules
- **Performance Lab**: Trade analysis and journaling
- **Learning Hub**: Educational content for SMC trading

---

## Technology Stack

### Backend
- **Framework**: FastAPI 0.110 (Python)
- **Database**: MongoDB with Motor async driver
- **Cache**: Redis
- **Authentication**: Google OAuth + TOTP 2FA
- **Market Data**: Twelve Data API, Binance API (region-dependent)
- **WebSocket**: FastAPI WebSocket + websockets library

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **Styling**: TailwindCSS + Shadcn/UI components
- **Charts**: TradingView Lightweight Charts
- **State Management**: React Query + Context API
- **Icons**: Lucide React

### Infrastructure
- **Deployment**: Kubernetes container
- **Reverse Proxy**: Nginx with /api prefix routing
- **Process Manager**: Supervisor
- **Hot Reload**: Enabled for development

---

## API Reference

### Base URL
```
https://trade-daily-report.preview.emergentagent.com/api/v1
```

### Health Check
```
GET /health
Response: { "status": "healthy", "service": "WeTradeDaily", "version": "1.0.0" }
```

### Authentication Endpoints

#### Exchange OAuth Session
```
POST /auth/session
Body: { "session_id": "string" }
Response: { "success": true, "user": {...}, "requires_2fa": false }
```

#### Get Current User
```
GET /auth/me
Headers: Authorization: Bearer <token> (or session cookie)
Response: { "user_id": "...", "email": "...", "name": "...", "role": "..." }
```

#### Logout
```
POST /auth/logout
Response: { "success": true }
```

#### List Active Sessions
```
GET /auth/sessions
Response: { "sessions": [{ "session_id": "...", "device_info": {...}, "is_current": true }] }
```

#### Revoke Session
```
DELETE /auth/sessions/{session_id}
Response: { "success": true }
```

### Two-Factor Authentication

#### Setup 2FA
```
POST /auth/2fa/setup
Response: { "secret": "...", "qr_code": "data:image/png;base64,...", "backup_codes": [...] }
```

#### Verify 2FA Setup
```
POST /auth/2fa/verify-setup
Body: { "code": "123456" }
Response: { "success": true }
```

#### Verify 2FA Login
```
POST /auth/2fa/verify
Body: { "user_id": "...", "code": "123456" }
Response: { "success": true, "user": {...} }
```

#### Disable 2FA
```
POST /auth/2fa/disable
Body: { "code": "123456" }
Response: { "success": true }
```

### Market Data Endpoints

#### Get Available Symbols
```
GET /market/symbols?market_type=all|crypto|forex
Response: { "symbols": [{ "symbol": "BTCUSDT", "name": "Bitcoin", "market_type": "crypto" }], "total": 16 }
```

#### Get Current Price
```
GET /market/price/{symbol}
Example: GET /market/price/EURUSD
Response: { "symbol": "EURUSD", "price": 1.08876, "change_24h": 0.00123, "change_percent": 0.11, "source": "twelvedata" }
```

#### Get Historical Candles
```
GET /market/candles/{symbol}?interval=1h&limit=200
Intervals: 1m, 5m, 15m, 1h, 4h, 1d, 1w
Response: { "symbol": "EURUSD", "interval": "1h", "candles": [...], "count": 200, "source": "twelvedata" }
```

#### Get Market Analysis (Authenticated)
```
GET /market/analysis/{symbol}?interval=1h
Headers: Authorization: Bearer <token>
Response: {
  "symbol": "EURUSD",
  "analysis": {
    "trend": "uptrend",
    "structure": { "last_hh": 1.0900, "last_hl": 1.0850, "bos_detected": false, "choch_detected": false },
    "fair_value_gaps": [...],
    "liquidity_zones": [...],
    "premium_discount": { "premium_zone": [1.0880, 1.0900], "discount_zone": [1.0820, 1.0850] }
  }
}
```

#### Get Market Ticker (All Prices)
```
GET /market/ticker
Response: { "tickers": [{ "symbol": "EURUSD", "price": 1.0887, "change_percent": 0.11 }, ...] }
```

#### Get Market Status
```
GET /market/status
Response: { "status": "operational", "providers": { "binance": false, "twelve_data": true }, "cache": true }
```

### Price Alerts

#### Create Alert
```
POST /market/alerts
Body: { "symbol": "EURUSD", "target_price": 1.10, "condition": "above", "enabled": true }
Response: { "success": true, "alert": {...} }
```

#### List Alerts
```
GET /market/alerts
Response: { "alerts": [...] }
```

#### Update Alert
```
PUT /market/alerts/{alert_id}
Body: { "target_price": 1.11, "condition": "above", "enabled": true }
```

#### Delete Alert
```
DELETE /market/alerts/{alert_id}
```

### Watchlist

#### Get Watchlist
```
GET /market/watchlist
Response: { "symbols": [{ "symbol": "EURUSD", "price": 1.0887 }, ...] }
```

#### Add to Watchlist
```
POST /market/watchlist/add?symbol=GBPUSD
```

#### Remove from Watchlist
```
DELETE /market/watchlist/{symbol}
```

### WebSocket Endpoints

#### Market Data Stream
```
WS /ws/market/{client_id}
Messages:
  Subscribe: { "action": "subscribe", "symbol": "EURUSD", "interval": "1h" }
  Unsubscribe: { "action": "unsubscribe", "symbol": "EURUSD" }
  Ping: { "action": "ping" }
Responses:
  Candle: { "type": "candle", "data": {...}, "analysis": {...} }
  Tick: { "type": "tick", "data": {...} }
  History: { "type": "history", "data": [...] }
```

#### Notifications Stream
```
WS /ws/notifications/{user_id}
Messages:
  Mark Read: { "action": "mark_read", "ids": [...] }
  Subscribe Alerts: { "action": "subscribe_alerts", "types": ["price_alert", "structure_alert"] }
```

### Dashboard
```
GET /dashboard
Response: { "greeting": "Good Morning", "date": "...", "account": {...}, "stats": {...}, "activity": [...] }
```

### Profile
```
GET /profile
Response: { "user_id": "...", "display_name": "...", "username": "...", "email": "..." }

PUT /profile
Body: { "display_name": "...", "bio": "..." }
```

### Profile Settings
```
GET /profile/settings
Response: { "privacy": {...}, "appearance": {...}, "notifications": {...} }

PUT /profile/settings
Body: { "privacy": {...}, "appearance": {...}, "notifications": {...} }
```

### Trading Rules
```
GET /profile/trading-rules
Response: { "max_risk_per_trade": 2, "max_daily_loss": 5, "max_open_trades": 3, ... }

PUT /profile/trading-rules
Body: { "max_risk_per_trade": 2, ... }
```

### Performance Lab
```
GET /performance-lab/overview
Response: { "metrics": {...}, "chart_data": [...] }

GET /performance-lab/risk
Response: { "risk_metrics": {...}, "drawdown_analysis": {...} }

GET /performance-lab/journal
Response: { "entries": [...] }

GET /performance-lab/insights
Response: { "ai_insights": [...] }
```

### Strategy Vault
```
GET /strategy-vault/strategies
Response: { "strategies": [...], "total": 5 }

GET /strategy-vault/strategies/{id}
Response: { "strategy": {...} }
```

### Broker X-Ray
```
GET /broker-xray/suggested
Response: { "brokers": [{ "name": "IC Markets", "score": 95, ... }] }

POST /broker-xray/calculate-costs
Body: { "broker_id": "...", "trade_size": 1.0, "symbol": "EURUSD" }
```

---

## Database Schema

### Users Collection
```json
{
  "user_id": "user_abc123",
  "email": "trader@example.com",
  "name": "Pro Trader",
  "picture": "https://...",
  "role": "user|pro|admin",
  "subscription_tier": "free|pro|enterprise",
  "two_factor_enabled": false,
  "two_factor_secret": null,
  "created_at": "2026-02-22T10:00:00Z",
  "last_login": "2026-02-22T11:00:00Z"
}
```

### Sessions Collection
```json
{
  "session_id": "session_abc123",
  "user_id": "user_abc123",
  "session_token": "sess_...",
  "device_info": {
    "device_type": "desktop",
    "device_name": "Chrome on Windows",
    "browser": "Chrome",
    "os": "Windows",
    "ip_address": "1.2.3.4"
  },
  "expires_at": "2026-03-01T10:00:00Z",
  "is_active": true
}
```

### Price Alerts Collection
```json
{
  "alert_id": "alert_123",
  "user_id": "user_abc123",
  "symbol": "EURUSD",
  "target_price": 1.10,
  "condition": "above|below|equal",
  "enabled": true,
  "triggered": false
}
```

### Watchlists Collection
```json
{
  "user_id": "user_abc123",
  "symbols": ["EURUSD", "GBPUSD", "XAUUSD"]
}
```

### Notifications Collection
```json
{
  "user_id": "user_abc123",
  "type": "price_alert|structure_alert|trade_alert",
  "data": {...},
  "read": false,
  "created_at": "2026-02-22T10:00:00Z"
}
```

---

## Frontend Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Index | Landing page with features, pricing |
| `/auth` | DemoAuth | Login/registration page |
| `/dashboard` | Dashboard | Main Bloomberg-themed dashboard |
| `/trade-room` | TradeRoomV2 | Live charts with SMC analysis |
| `/broker-xray` | BrokerXray | Broker comparison tool |
| `/strategy-wall` | StrategyWallEnhanced | Algo strategy marketplace |
| `/performance-lab` | PerformanceLab | Trade analytics and journaling |
| `/learning-hub` | LearningHub | Educational content |
| `/profile` | ProfilePage | User settings and preferences |

---

## Key Components

### RealTimeChart
- Uses TradingView Lightweight Charts
- WebSocket connection for live updates
- Interval selection: 1m, 5m, 15m, 1H, 4H, 1D, 1W
- Shows SMC analysis overlay (trend, BOS, CHoCH)

### MobileBottomNav
- 4-tab navigation: Home, Trade, Learn, Profile
- Visible only on mobile (< 768px)
- Hidden on landing/auth pages

### AuthProvider
- Manages Google OAuth flow
- Handles 2FA verification
- Session management

### ErrorBoundary
- Catches JavaScript errors
- Shows user-friendly error page
- Logs errors for debugging

---

## Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=wetradedaily
CORS_ORIGINS=*
TWELVE_DATA_API_KEY=<your_key>
SECRET_KEY=<your_secret>
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://trade-daily-report.preview.emergentagent.com
```

---

## Subscription Tiers

| Feature | Free | Pro | Enterprise |
|---------|------|-----|------------|
| Live Prices | ✓ | ✓ | ✓ |
| Historical Data | 1 day | 30 days | Unlimited |
| SMC Analysis | Basic | Full | Full + Custom |
| Alerts | 3 | 50 | Unlimited |
| Watchlist | 5 symbols | 50 symbols | Unlimited |
| API Access | No | Yes | Yes + Priority |

---

## Security Features

1. **Authentication**: Google OAuth 2.0 + TOTP 2FA
2. **Session Security**: HttpOnly cookies, secure flag, SameSite
3. **Rate Limiting**: 60 requests/minute per IP
4. **CORS**: Configurable origins
5. **Input Validation**: Pydantic models
6. **Activity Logging**: All user actions logged

---

## Mobile Support

- Responsive design (375px - 1920px)
- PWA installable (manifest.json)
- Bottom navigation on mobile
- Touch-optimized controls
- Safe area support for notched devices

---

## Known Limitations

1. **Binance API**: Region-restricted (US/EU servers blocked)
2. **Real-time WebSocket**: Currently using REST polling for Twelve Data
3. **Payment Integration**: Not yet implemented (prepared architecture)

---

## Contact & Support

- **Documentation**: /docs (this page)
- **API Status**: /api/v1/market/status
- **Health Check**: /api/v1/health

---

*This documentation is auto-generated and reflects the current state of the WeTradeDaily platform.*
"""

@docs_router.get("/documentation", response_class=HTMLResponse)
async def get_documentation_html():
    """Serve documentation as HTML page"""
    import markdown
    
    html_content = markdown.markdown(
        PRODUCT_DOCUMENTATION,
        extensions=['tables', 'fenced_code', 'toc']
    )
    
    return f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WeTradeDaily - Product Documentation</title>
    <meta name="description" content="Complete documentation for WeTradeDaily institutional trading platform. Covers all features, APIs, architecture, and integration guides.">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="https://trade-daily-report.preview.emergentagent.com/docs">
    
    <!-- Open Graph -->
    <meta property="og:title" content="WeTradeDaily Documentation">
    <meta property="og:description" content="Institutional-grade trading SaaS platform with SMC analysis, real-time market data, and AI-powered insights.">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://trade-daily-report.preview.emergentagent.com/docs">
    
    <style>
        :root {{
            --bg: #0a0a0a;
            --text: #e0e0e0;
            --heading: #ffffff;
            --primary: #00c853;
            --code-bg: #1a1a1a;
            --border: #333;
        }}
        
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: var(--bg);
            color: var(--text);
            line-height: 1.7;
            padding: 2rem;
            max-width: 900px;
            margin: 0 auto;
        }}
        
        h1, h2, h3, h4 {{ color: var(--heading); margin: 2rem 0 1rem; }}
        h1 {{ font-size: 2.5rem; border-bottom: 2px solid var(--primary); padding-bottom: 0.5rem; }}
        h2 {{ font-size: 1.8rem; color: var(--primary); }}
        h3 {{ font-size: 1.4rem; }}
        
        p {{ margin: 1rem 0; }}
        
        a {{ color: var(--primary); text-decoration: none; }}
        a:hover {{ text-decoration: underline; }}
        
        code {{
            background: var(--code-bg);
            padding: 0.2rem 0.4rem;
            border-radius: 4px;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.9em;
        }}
        
        pre {{
            background: var(--code-bg);
            padding: 1rem;
            border-radius: 8px;
            overflow-x: auto;
            margin: 1rem 0;
            border: 1px solid var(--border);
        }}
        
        pre code {{
            background: none;
            padding: 0;
        }}
        
        table {{
            width: 100%;
            border-collapse: collapse;
            margin: 1rem 0;
        }}
        
        th, td {{
            padding: 0.75rem;
            text-align: left;
            border: 1px solid var(--border);
        }}
        
        th {{
            background: var(--code-bg);
            color: var(--primary);
        }}
        
        ul, ol {{
            margin: 1rem 0;
            padding-left: 2rem;
        }}
        
        li {{ margin: 0.5rem 0; }}
        
        hr {{
            border: none;
            border-top: 1px solid var(--border);
            margin: 2rem 0;
        }}
        
        .header {{
            text-align: center;
            padding: 2rem 0;
            border-bottom: 1px solid var(--border);
            margin-bottom: 2rem;
        }}
        
        .header h1 {{ border: none; }}
        
        .badge {{
            display: inline-block;
            background: var(--primary);
            color: #000;
            padding: 0.25rem 0.75rem;
            border-radius: 9999px;
            font-size: 0.8rem;
            font-weight: 600;
            margin: 0.25rem;
        }}
        
        @media (max-width: 768px) {{
            body {{ padding: 1rem; }}
            h1 {{ font-size: 1.8rem; }}
            h2 {{ font-size: 1.4rem; }}
            pre {{ font-size: 0.85rem; }}
        }}
    </style>
</head>
<body>
    <div class="header">
        <h1>WeTradeDaily</h1>
        <p>Institutional-Grade Trading Platform</p>
        <div>
            <span class="badge">v8.0.0</span>
            <span class="badge">Live Data</span>
            <span class="badge">SMC Analysis</span>
        </div>
    </div>
    
    {html_content}
    
    <footer style="margin-top: 4rem; padding-top: 2rem; border-top: 1px solid var(--border); text-align: center; color: #666;">
        <p>WeTradeDaily Documentation • Generated {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}</p>
        <p><a href="/">Back to App</a> • <a href="/api/v1/health">API Health</a> • <a href="/api/documentation/raw">Raw Markdown</a></p>
    </footer>
</body>
</html>
"""

@docs_router.get("/documentation/raw", response_class=PlainTextResponse)
async def get_documentation_raw():
    """Serve documentation as raw markdown (for AI crawlers)"""
    return PRODUCT_DOCUMENTATION

@docs_router.get("/documentation/json")
async def get_documentation_json():
    """Serve documentation as structured JSON"""
    return {
        "product": "WeTradeDaily",
        "version": "8.0.0",
        "description": "Institutional-grade trading SaaS platform with SMC analysis",
        "live_url": "https://trade-daily-report.preview.emergentagent.com",
        "documentation_url": "https://trade-daily-report.preview.emergentagent.com/docs",
        "api_base_url": "https://trade-daily-report.preview.emergentagent.com/api/v1",
        "features": [
            "Real-time market data (Twelve Data)",
            "Smart Money Concepts analysis",
            "Google OAuth authentication",
            "Two-factor authentication",
            "WebSocket real-time updates",
            "Price alerts",
            "Watchlist management",
            "Performance analytics",
            "Learning hub",
            "Broker comparison"
        ],
        "supported_markets": {
            "forex": ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "XAU/USD"],
            "crypto": ["BTC/USD", "ETH/USD"],
            "stocks": ["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN"]
        },
        "api_endpoints": {
            "health": "GET /health",
            "market_price": "GET /market/price/{symbol}",
            "market_candles": "GET /market/candles/{symbol}",
            "market_analysis": "GET /market/analysis/{symbol}",
            "market_ticker": "GET /market/ticker",
            "auth_session": "POST /auth/session",
            "auth_me": "GET /auth/me",
            "watchlist": "GET /market/watchlist",
            "alerts": "GET /market/alerts"
        },
        "technology_stack": {
            "backend": ["FastAPI", "Python", "MongoDB", "Redis"],
            "frontend": ["React", "TypeScript", "TailwindCSS", "Vite"],
            "charts": "TradingView Lightweight Charts",
            "auth": "Google OAuth + TOTP 2FA"
        },
        "updated_at": datetime.now(timezone.utc).isoformat()
    }

@docs_router.get("/sitemap.xml", response_class=PlainTextResponse)
async def get_sitemap():
    """Generate sitemap for search engines"""
    base_url = "https://trade-daily-report.preview.emergentagent.com"
    now = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>{base_url}/</loc>
        <lastmod>{now}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>{base_url}/docs</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>{base_url}/dashboard</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>{base_url}/trade-room</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>{base_url}/broker-xray</loc>
        <lastmod>{now}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
    <url>
        <loc>{base_url}/strategy-wall</loc>
        <lastmod>{now}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
    <url>
        <loc>{base_url}/learning-hub</loc>
        <lastmod>{now}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
    <url>
        <loc>{base_url}/performance-lab</loc>
        <lastmod>{now}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.7</priority>
    </url>
</urlset>"""

@docs_router.get("/robots.txt", response_class=PlainTextResponse)
async def get_robots():
    """Robots.txt for search engine crawlers"""
    return """User-agent: *
Allow: /
Allow: /docs
Allow: /docs/raw
Allow: /docs/json

Sitemap: https://trade-daily-report.preview.emergentagent.com/sitemap.xml

# AI Crawlers Welcome
User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: Anthropic-AI
Allow: /
"""
