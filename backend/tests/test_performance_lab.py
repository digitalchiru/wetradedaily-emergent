"""
Performance Lab Backend Tests
Tests for MT5 connection, overview metrics, risk analytics, trades, journal, and insights
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
API_PREFIX = "/api/v1/performance-lab"


class TestPerformanceLabBrokers:
    """Test brokers endpoint"""
    
    def test_get_brokers(self):
        """Test GET /brokers returns list of supported brokers"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/brokers")
        assert response.status_code == 200
        
        data = response.json()
        assert "brokers" in data
        assert len(data["brokers"]) > 0
        
        # Check broker structure
        broker = data["brokers"][0]
        assert "id" in broker
        assert "name" in broker
        assert "servers" in broker
        
        # Check for expected brokers
        broker_names = [b["name"] for b in data["brokers"]]
        assert "Exness" in broker_names
        print(f"PASS: Found {len(data['brokers'])} brokers")


class TestPerformanceLabChecklist:
    """Test checklist items endpoint"""
    
    def test_get_checklist_items(self):
        """Test GET /checklist-items returns default checklist"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/checklist-items")
        assert response.status_code == 200
        
        data = response.json()
        assert "items" in data
        assert len(data["items"]) == 5
        
        expected_items = [
            "Checked higher timeframe",
            "Risk within limits",
            "Fits my trading plan",
            "Key levels identified",
            "Economic calendar checked"
        ]
        for item in expected_items:
            assert item in data["items"]
        
        print(f"PASS: Found {len(data['items'])} checklist items")


class TestMT5AccountConnection:
    """Test MT5 account connection flow"""
    
    def test_connect_account_success(self):
        """Test POST /connect with valid credentials"""
        response = requests.post(
            f"{BASE_URL}{API_PREFIX}/connect",
            json={
                "broker": "Exness",
                "account_id": "289401",
                "investor_password": "demo123"
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "Successfully connected" in data["message"]
        assert data["account"] is not None
        
        # Verify account data
        account = data["account"]
        assert account["broker"] == "Exness"
        assert account["account_id"] == "289401"
        assert account["is_connected"] == True
        assert account["balance"] > 0
        assert account["equity"] > 0
        assert "last_synced" in account
        
        print(f"PASS: Account connected - Balance: ${account['balance']}")
    
    def test_get_connected_account(self):
        """Test GET /account after connecting"""
        # First connect
        requests.post(
            f"{BASE_URL}{API_PREFIX}/connect",
            json={
                "broker": "Exness",
                "account_id": "289401",
                "investor_password": "demo123"
            }
        )
        
        # Then get account
        response = requests.get(f"{BASE_URL}{API_PREFIX}/account")
        assert response.status_code == 200
        
        # Account can be null if not connected in current session (stateless)
        # But API should return 200
        print("PASS: GET /account returns 200")


class TestOverviewMetrics:
    """Test overview and equity curve endpoints"""
    
    def test_get_overview_metrics(self):
        """Test GET /overview returns metrics and equity curve"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/overview")
        assert response.status_code == 200
        
        data = response.json()
        
        # Verify metrics structure
        assert "metrics" in data
        metrics = data["metrics"]
        
        required_fields = [
            "total_return_percent",
            "monthly_return_percent",
            "max_drawdown_percent",
            "current_drawdown_percent",
            "win_rate_percent",
            "profit_factor",
            "avg_rr",
            "total_trades"
        ]
        for field in required_fields:
            assert field in metrics, f"Missing field: {field}"
        
        # Verify equity curve
        assert "equity_curve" in data
        assert len(data["equity_curve"]) > 0
        
        # Check equity curve point structure
        point = data["equity_curve"][0]
        assert "date" in point
        assert "equity" in point
        assert "balance" in point
        
        print(f"PASS: Overview - Total trades: {metrics['total_trades']}, Win rate: {metrics['win_rate_percent']}%")


class TestRiskAnalytics:
    """Test risk stability score and behavior detection"""
    
    def test_get_risk_analysis(self):
        """Test GET /risk returns risk stability data"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/risk")
        assert response.status_code == 200
        
        data = response.json()
        
        # Verify score
        assert "score" in data
        assert 0 <= data["score"] <= 100
        
        # Verify metrics
        assert "metrics" in data
        metrics = data["metrics"]
        required_metrics = [
            "risk_per_trade",
            "lot_consistency",
            "consecutive_losses",
            "largest_single_loss_percent",
            "margin_usage_percent",
            "overleveraging_flag"
        ]
        for field in required_metrics:
            assert field in metrics, f"Missing metric: {field}"
        
        # Verify behavior flags (4 flags expected)
        assert "behavior_flags" in data
        assert len(data["behavior_flags"]) == 4
        
        flag_names = [f["name"] for f in data["behavior_flags"]]
        expected_flags = ["Martingale Pattern", "Revenge Trading", "Overtrading", "Lot Spike"]
        for flag in expected_flags:
            assert flag in flag_names, f"Missing behavior flag: {flag}"
        
        # Check flag structure
        for flag in data["behavior_flags"]:
            assert "name" in flag
            assert "detected" in flag
            assert "severity" in flag
            assert flag["severity"] in ["clear", "warning", "detected"]
        
        # Verify recommendation
        assert "recommendation" in data
        assert len(data["recommendation"]) > 0
        
        print(f"PASS: Risk score: {data['score']}/100, Flags: {len(data['behavior_flags'])}")


class TestTradesAPI:
    """Test trades listing and pagination"""
    
    def test_get_trades_list(self):
        """Test GET /trades returns paginated trades"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/trades?page=1&limit=10")
        assert response.status_code == 200
        
        data = response.json()
        
        # Verify pagination info
        assert "trades" in data
        assert "total" in data
        assert "page" in data
        assert "limit" in data
        
        assert data["page"] == 1
        assert data["limit"] == 10
        assert data["total"] >= len(data["trades"])
        
        # Verify trade structure
        if len(data["trades"]) > 0:
            trade = data["trades"][0]
            required_fields = [
                "id", "ticket_id", "account_id", "symbol", "direction",
                "lot_size", "entry_price", "exit_price", "open_time",
                "close_time", "profit", "journal_status"
            ]
            for field in required_fields:
                assert field in trade, f"Missing trade field: {field}"
            
            # Verify direction enum
            assert trade["direction"] in ["buy", "sell"]
            
            # Verify journal status enum
            assert trade["journal_status"] in ["NEW", "JOURNALED"]
        
        print(f"PASS: Trades - Total: {data['total']}, Page: {data['page']}")
    
    def test_get_trades_pagination(self):
        """Test trades pagination works correctly"""
        # Get page 1
        response1 = requests.get(f"{BASE_URL}{API_PREFIX}/trades?page=1&limit=5")
        assert response1.status_code == 200
        data1 = response1.json()
        
        # Get page 2
        response2 = requests.get(f"{BASE_URL}{API_PREFIX}/trades?page=2&limit=5")
        assert response2.status_code == 200
        data2 = response2.json()
        
        # Verify different trades
        if len(data1["trades"]) > 0 and len(data2["trades"]) > 0:
            ids1 = {t["id"] for t in data1["trades"]}
            ids2 = {t["id"] for t in data2["trades"]}
            assert ids1.isdisjoint(ids2), "Pagination should return different trades"
        
        print("PASS: Pagination returns different trades")
    
    def test_get_single_trade(self):
        """Test GET /trades/{trade_id}"""
        # First get list to get a trade ID
        list_response = requests.get(f"{BASE_URL}{API_PREFIX}/trades?page=1&limit=1")
        assert list_response.status_code == 200
        
        trades = list_response.json()["trades"]
        if len(trades) == 0:
            pytest.skip("No trades available")
        
        trade_id = trades[0]["id"]
        
        # Get single trade
        response = requests.get(f"{BASE_URL}{API_PREFIX}/trades/{trade_id}")
        assert response.status_code == 200
        
        trade = response.json()
        assert trade["id"] == trade_id
        
        print(f"PASS: Got single trade: {trade_id}")
    
    def test_get_nonexistent_trade(self):
        """Test GET /trades/{trade_id} with invalid ID returns 404"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/trades/nonexistent_trade_id_12345")
        assert response.status_code == 404
        
        print("PASS: Non-existent trade returns 404")


class TestJournalAPI:
    """Test trade journal CRUD operations"""
    
    def test_create_journal_entry(self):
        """Test POST /journal creates journal entry"""
        # First get a trade ID
        list_response = requests.get(f"{BASE_URL}{API_PREFIX}/trades?page=1&limit=1")
        trades = list_response.json()["trades"]
        if len(trades) == 0:
            pytest.skip("No trades available")
        
        trade_id = trades[0]["id"]
        
        # Create journal entry
        journal_data = {
            "trade_id": trade_id,
            "pre_market_analysis": "Testing pre-market analysis",
            "post_trade_review": "Testing post-trade review",
            "emotions_during_trade": "Calm and focused",
            "lesson_learned": "Stick to the plan",
            "trade_rating": 4,
            "checklist": {
                "Checked higher timeframe": True,
                "Risk within limits": True,
                "Fits my trading plan": True
            },
            "setup_type": "Breakout",
            "tags": ["test", "gold"]
        }
        
        response = requests.post(
            f"{BASE_URL}{API_PREFIX}/journal",
            json=journal_data
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["trade_id"] == trade_id
        assert data["pre_market_analysis"] == journal_data["pre_market_analysis"]
        assert data["trade_rating"] == 4
        assert "id" in data
        assert "created_at" in data
        
        print(f"PASS: Created journal entry for trade {trade_id}")
    
    def test_get_journal_entry(self):
        """Test GET /journal/{trade_id}"""
        # First get a trade and create journal
        list_response = requests.get(f"{BASE_URL}{API_PREFIX}/trades?page=1&limit=1")
        trades = list_response.json()["trades"]
        if len(trades) == 0:
            pytest.skip("No trades available")
        
        trade_id = trades[0]["id"]
        
        # Create journal entry
        requests.post(
            f"{BASE_URL}{API_PREFIX}/journal",
            json={
                "trade_id": trade_id,
                "pre_market_analysis": "Test analysis",
                "trade_rating": 3
            }
        )
        
        # Get journal entry
        response = requests.get(f"{BASE_URL}{API_PREFIX}/journal/{trade_id}")
        # Note: Journal may or may not exist depending on server state
        assert response.status_code == 200
        
        data = response.json()
        if data is not None:
            assert data["trade_id"] == trade_id
            print(f"PASS: Got journal entry for trade {trade_id}")
        else:
            print(f"PASS: Journal endpoint returns null for no entry (expected)")
    
    def test_journal_invalid_trade(self):
        """Test POST /journal with invalid trade returns 404"""
        response = requests.post(
            f"{BASE_URL}{API_PREFIX}/journal",
            json={
                "trade_id": "invalid_trade_id_12345",
                "pre_market_analysis": "Test",
                "trade_rating": 3
            }
        )
        assert response.status_code == 404
        
        print("PASS: Journal for invalid trade returns 404")


class TestInsightsAPI:
    """Test AI insights endpoint"""
    
    def test_get_insights(self):
        """Test GET /insights returns consistency grade and AI insights"""
        response = requests.get(f"{BASE_URL}{API_PREFIX}/insights")
        assert response.status_code == 200
        
        data = response.json()
        
        # Verify consistency grade
        assert "consistency" in data
        consistency = data["consistency"]
        
        consistency_fields = [
            "grade", "score", "monthly_consistency",
            "positive_weeks", "negative_weeks",
            "best_month", "worst_month"
        ]
        for field in consistency_fields:
            assert field in consistency, f"Missing consistency field: {field}"
        
        # Grade should be A-F
        assert consistency["grade"] in ["A", "B", "C", "D", "F"]
        assert 0 <= consistency["score"] <= 100
        
        # Verify insights array
        assert "insights" in data
        assert isinstance(data["insights"], list)
        
        if len(data["insights"]) > 0:
            insight = data["insights"][0]
            assert "type" in insight
            assert "title" in insight
            assert "description" in insight
            assert insight["type"] in ["success", "warning", "danger", "info"]
        
        print(f"PASS: Insights - Grade: {consistency['grade']}, Insights count: {len(data['insights'])}")


class TestSyncAPI:
    """Test account sync endpoint"""
    
    def test_sync_account(self):
        """Test POST /sync syncs account data"""
        # First connect
        requests.post(
            f"{BASE_URL}{API_PREFIX}/connect",
            json={
                "broker": "Exness",
                "account_id": "289401",
                "investor_password": "demo123"
            }
        )
        
        # Then sync
        response = requests.post(f"{BASE_URL}{API_PREFIX}/sync")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "trades_synced" in data
        assert data["trades_synced"] > 0
        
        print(f"PASS: Synced {data['trades_synced']} trades")


class TestFullPerformanceData:
    """Test full data endpoint"""
    
    def test_get_full_data(self):
        """Test GET /full returns all performance data"""
        # First connect
        requests.post(
            f"{BASE_URL}{API_PREFIX}/connect",
            json={
                "broker": "Exness",
                "account_id": "289401",
                "investor_password": "demo123"
            }
        )
        
        response = requests.get(f"{BASE_URL}{API_PREFIX}/full")
        assert response.status_code == 200
        
        data = response.json()
        
        # All sections should be present
        assert "account" in data
        assert "overview" in data
        assert "risk" in data
        assert "insights" in data
        
        # Overview should have metrics and equity curve
        if data["overview"]:
            assert "metrics" in data["overview"]
            assert "equity_curve" in data["overview"]
        
        print("PASS: Full performance data returned")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
