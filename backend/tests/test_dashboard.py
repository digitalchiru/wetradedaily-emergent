"""
Dashboard API Tests
Tests for the main dashboard endpoints returning aggregated data
"""

import pytest
import requests
import os

# Use the public URL from environment
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
if not BASE_URL:
    BASE_URL = "https://trading-journal-88.preview.emergentagent.com"


class TestDashboardAPI:
    """Dashboard endpoint tests - all endpoints return mock data"""
    
    def test_get_dashboard_data_status(self):
        """Test main dashboard endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    
    def test_get_dashboard_data_structure(self):
        """Test dashboard data has all required fields"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        # Check all required top-level fields
        required_fields = [
            "greeting", "account_summary", "quick_stats",
            "feature_cards", "market_tickers", "recent_activity",
            "performance_snapshot"
        ]
        for field in required_fields:
            assert field in data, f"Missing required field: {field}"
    
    def test_greeting_time_based(self):
        """Test greeting is a non-empty string"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        assert "greeting" in data
        assert isinstance(data["greeting"], str)
        assert len(data["greeting"]) > 0
        # Should be Good Morning, Good Afternoon, or Good Evening
        assert data["greeting"] in ["Good Morning", "Good Afternoon", "Good Evening"]
    
    def test_account_summary_structure(self):
        """Test account summary has all required fields"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        account = data["account_summary"]
        required_fields = [
            "balance", "equity", "margin_used", "free_margin",
            "account_type", "broker", "account_id", "is_connected"
        ]
        for field in required_fields:
            assert field in account, f"Missing account field: {field}"
        
        # Validate types
        assert isinstance(account["balance"], (int, float))
        assert isinstance(account["equity"], (int, float))
        assert isinstance(account["broker"], str)
        assert isinstance(account["is_connected"], bool)
    
    def test_quick_stats_structure(self):
        """Test quick stats array has 4 items with correct structure"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        stats = data["quick_stats"]
        assert isinstance(stats, list)
        assert len(stats) == 4, f"Expected 4 quick stats, got {len(stats)}"
        
        # Verify each stat has required fields
        for stat in stats:
            assert "label" in stat
            assert "value" in stat
            assert "trend" in stat
            assert stat["trend"] in ["up", "down", "neutral"]
    
    def test_quick_stats_labels(self):
        """Test quick stats have expected labels"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        labels = [stat["label"] for stat in data["quick_stats"]]
        expected_labels = ["Today's P/L", "Win Rate", "Open Trades", "Risk Score"]
        
        for label in expected_labels:
            assert label in labels, f"Missing quick stat label: {label}"
    
    def test_feature_cards_structure(self):
        """Test feature cards array has 5 items with correct structure"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        cards = data["feature_cards"]
        assert isinstance(cards, list)
        assert len(cards) == 5, f"Expected 5 feature cards, got {len(cards)}"
        
        for card in cards:
            assert "id" in card
            assert "title" in card
            assert "description" in card
            assert "icon" in card
            assert "path" in card
            assert "color" in card
    
    def test_feature_cards_paths(self):
        """Test feature cards have correct navigation paths"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        expected_paths = {
            "trade-room": "/trade-room",
            "performance-lab": "/performance-lab",
            "broker-xray": "/broker-xray",
            "strategy-vault": "/strategy-wall",
            "learning-hub": "/learning-hub"
        }
        
        for card in data["feature_cards"]:
            card_id = card["id"]
            if card_id in expected_paths:
                assert card["path"] == expected_paths[card_id], \
                    f"Card {card_id} has wrong path: {card['path']}"
    
    def test_market_tickers_structure(self):
        """Test market tickers have required fields"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        tickers = data["market_tickers"]
        assert isinstance(tickers, list)
        assert len(tickers) >= 5, f"Expected at least 5 tickers, got {len(tickers)}"
        
        for ticker in tickers:
            assert "symbol" in ticker
            assert "price" in ticker
            assert "change_percent" in ticker
            assert isinstance(ticker["price"], (int, float))
            assert isinstance(ticker["change_percent"], (int, float))
    
    def test_market_tickers_symbols(self):
        """Test market tickers include expected symbols"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        symbols = [t["symbol"] for t in data["market_tickers"]]
        expected_symbols = ["XAUUSD", "EURUSD", "BTCUSD", "USDJPY", "GBPUSD"]
        
        for symbol in expected_symbols:
            assert symbol in symbols, f"Missing ticker symbol: {symbol}"
    
    def test_recent_activity_structure(self):
        """Test recent activity has correct structure"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        activities = data["recent_activity"]
        assert isinstance(activities, list)
        assert len(activities) >= 3, f"Expected at least 3 activities"
        
        for activity in activities:
            assert "id" in activity
            assert "type" in activity
            assert "title" in activity
            assert "description" in activity
            assert "time" in activity
            assert "icon" in activity
            assert "color" in activity
    
    def test_performance_snapshot_structure(self):
        """Test performance snapshot has equity curve and weekly stats"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard")
        data = response.json()
        
        snapshot = data["performance_snapshot"]
        assert "equity_curve" in snapshot
        assert "weekly_stats" in snapshot
        
        # Verify equity curve has data points
        equity_curve = snapshot["equity_curve"]
        assert isinstance(equity_curve, list)
        assert len(equity_curve) >= 5, "Expected at least 5 equity curve points"
        
        for point in equity_curve:
            assert "date" in point
            assert "value" in point


class TestMarketTickersEndpoint:
    """Tests for /market-tickers endpoint"""
    
    def test_market_tickers_status(self):
        """Test market tickers endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard/market-tickers")
        assert response.status_code == 200
    
    def test_market_tickers_response_structure(self):
        """Test response has tickers array"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard/market-tickers")
        data = response.json()
        
        assert "tickers" in data
        assert isinstance(data["tickers"], list)
        assert len(data["tickers"]) >= 5


class TestQuickStatsEndpoint:
    """Tests for /quick-stats endpoint"""
    
    def test_quick_stats_status(self):
        """Test quick stats endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard/quick-stats")
        assert response.status_code == 200
    
    def test_quick_stats_response_structure(self):
        """Test response has stats array"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard/quick-stats")
        data = response.json()
        
        assert "stats" in data
        assert isinstance(data["stats"], list)
        assert len(data["stats"]) == 4


class TestRecentActivityEndpoint:
    """Tests for /recent-activity endpoint"""
    
    def test_recent_activity_status(self):
        """Test recent activity endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard/recent-activity")
        assert response.status_code == 200
    
    def test_recent_activity_response_structure(self):
        """Test response has activities array"""
        response = requests.get(f"{BASE_URL}/api/v1/dashboard/recent-activity")
        data = response.json()
        
        assert "activities" in data
        assert isinstance(data["activities"], list)
        assert len(data["activities"]) >= 3


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
