"""
Test suite for WeTradeDaily - Payments, Billing, and Push Notifications features
Tests: Stripe packages API, service worker, protected routes, market ticker
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://trade-daily-report.preview.emergentagent.com').rstrip('/')


class TestHealthEndpoint:
    """Test health endpoint"""
    
    def test_health_returns_healthy(self):
        """GET /api/v1/health should return healthy status"""
        response = requests.get(f"{BASE_URL}/api/v1/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "service" in data
        assert data["service"] == "WeTradeDaily"
        print(f"✓ Health check passed: {data}")


class TestPaymentsPackagesAPI:
    """Test GET /api/v1/payments/packages endpoint"""
    
    def test_packages_returns_list(self):
        """Should return list of subscription packages"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/packages")
        assert response.status_code == 200
        data = response.json()
        assert "packages" in data
        packages = data["packages"]
        assert len(packages) == 3  # pro_monthly, pro_yearly, enterprise_monthly
        print(f"✓ Packages endpoint returned {len(packages)} packages")
    
    def test_packages_structure(self):
        """Should have correct package structure"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/packages")
        data = response.json()
        packages = data["packages"]
        
        for pkg in packages:
            assert "id" in pkg
            assert "name" in pkg
            assert "amount" in pkg
            assert "currency" in pkg
            assert "period" in pkg
            assert "tier" in pkg
            assert "features" in pkg
            assert isinstance(pkg["features"], list)
            print(f"✓ Package '{pkg['name']}': ${pkg['amount']}/{pkg['period']}")
    
    def test_pro_monthly_package(self):
        """Should have pro_monthly package with correct details"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/packages")
        data = response.json()
        packages = {p["id"]: p for p in data["packages"]}
        
        assert "pro_monthly" in packages
        pro = packages["pro_monthly"]
        assert pro["amount"] == 29.0
        assert pro["currency"] == "usd"
        assert pro["period"] == "monthly"
        assert pro["tier"] == "pro"
        print(f"✓ Pro Monthly package verified: ${pro['amount']}/month")
    
    def test_pro_yearly_package(self):
        """Should have pro_yearly package with correct details"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/packages")
        data = response.json()
        packages = {p["id"]: p for p in data["packages"]}
        
        assert "pro_yearly" in packages
        yearly = packages["pro_yearly"]
        assert yearly["amount"] == 290.0
        assert yearly["period"] == "yearly"
        assert "2 Months Free" in yearly["features"]
        print(f"✓ Pro Yearly package verified: ${yearly['amount']}/year")
    
    def test_enterprise_monthly_package(self):
        """Should have enterprise_monthly package with correct details"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/packages")
        data = response.json()
        packages = {p["id"]: p for p in data["packages"]}
        
        assert "enterprise_monthly" in packages
        enterprise = packages["enterprise_monthly"]
        assert enterprise["amount"] == 99.0
        assert enterprise["tier"] == "enterprise"
        assert "API Access" in enterprise["features"]
        print(f"✓ Enterprise package verified: ${enterprise['amount']}/month")


class TestMarketTickerAPI:
    """Test GET /api/v1/market/ticker endpoint"""
    
    def test_ticker_returns_data(self):
        """Should return market ticker data"""
        response = requests.get(f"{BASE_URL}/api/v1/market/ticker")
        assert response.status_code == 200
        data = response.json()
        assert "tickers" in data
        assert "updated_at" in data
        tickers = data["tickers"]
        assert len(tickers) > 0
        print(f"✓ Ticker endpoint returned {len(tickers)} tickers")
    
    def test_ticker_structure(self):
        """Should have correct ticker structure"""
        response = requests.get(f"{BASE_URL}/api/v1/market/ticker")
        data = response.json()
        tickers = data["tickers"]
        
        for ticker in tickers:
            assert "symbol" in ticker
            assert "price" in ticker
            assert "change" in ticker
            assert "change_percent" in ticker
            print(f"✓ {ticker['symbol']}: ${ticker['price']:.2f} ({ticker['change_percent']:.2f}%)")
    
    def test_ticker_contains_btc(self):
        """Should contain BTC ticker"""
        response = requests.get(f"{BASE_URL}/api/v1/market/ticker")
        data = response.json()
        symbols = [t["symbol"] for t in data["tickers"]]
        assert "BTCUSD" in symbols
        print(f"✓ BTCUSD found in ticker data")


class TestServiceWorkerAccess:
    """Test service worker accessibility at /sw.js"""
    
    def test_service_worker_accessible(self):
        """Service worker should be accessible at /sw.js"""
        response = requests.get(f"{BASE_URL}/sw.js")
        assert response.status_code == 200
        content = response.text
        assert "WeTradeDaily Service Worker" in content
        print(f"✓ Service worker accessible at /sw.js")
    
    def test_service_worker_has_push_handler(self):
        """Service worker should have push notification handler"""
        response = requests.get(f"{BASE_URL}/sw.js")
        content = response.text
        assert "self.addEventListener('push'" in content
        print(f"✓ Service worker has push notification handler")
    
    def test_service_worker_has_cache_name(self):
        """Service worker should define cache name"""
        response = requests.get(f"{BASE_URL}/sw.js")
        content = response.text
        assert "CACHE_NAME" in content
        assert "wetradedaily-v1" in content
        print(f"✓ Service worker has cache configuration")


class TestProtectedEndpoints:
    """Test protected routes require authentication"""
    
    def test_checkout_requires_auth(self):
        """POST /api/v1/payments/checkout should require auth"""
        response = requests.post(
            f"{BASE_URL}/api/v1/payments/checkout",
            json={"package_id": "pro_monthly", "origin_url": "https://test.com"}
        )
        assert response.status_code == 401
        print(f"✓ Checkout endpoint requires authentication")
    
    def test_subscription_requires_auth(self):
        """GET /api/v1/payments/subscription should require auth"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/subscription")
        assert response.status_code == 401
        print(f"✓ Subscription endpoint requires authentication")
    
    def test_payment_history_requires_auth(self):
        """GET /api/v1/payments/history should require auth"""
        response = requests.get(f"{BASE_URL}/api/v1/payments/history")
        assert response.status_code == 401
        print(f"✓ Payment history endpoint requires authentication")
    
    def test_auth_me_requires_auth(self):
        """GET /api/v1/auth/me should return 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/v1/auth/me")
        assert response.status_code == 401
        print(f"✓ Auth/me endpoint requires authentication")


class TestProjectReport:
    """Test project report file exists"""
    
    def test_project_report_exists(self):
        """Project report file should exist"""
        report_path = "/app/WeTradeDaily_Project_Report.md"
        assert os.path.exists(report_path)
        print(f"✓ Project report exists at {report_path}")
    
    def test_project_report_has_content(self):
        """Project report should have substantial content"""
        report_path = "/app/WeTradeDaily_Project_Report.md"
        with open(report_path, "r") as f:
            content = f.read()
        assert len(content) > 1000
        assert "WeTradeDaily" in content
        assert "Executive Summary" in content
        print(f"✓ Project report has {len(content)} characters")


class TestWebhookEndpoint:
    """Test Stripe webhook endpoint"""
    
    def test_webhook_endpoint_exists(self):
        """POST /api/webhook/stripe should be accessible"""
        # Webhooks return error without proper Stripe signature but endpoint should exist
        response = requests.post(f"{BASE_URL}/api/webhook/stripe", data=b"test")
        # Should not be 404 - endpoint exists
        assert response.status_code != 404
        print(f"✓ Webhook endpoint exists, status: {response.status_code}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
