"""
Test User Accounts API - My Broker X-Ray Feature
Tests for linked account management and trading data retrieval
"""

import pytest
import requests
import os
from datetime import date, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestUserAccountsProfile:
    """Tests for user profile and linked accounts management"""
    
    def test_get_profile_demo_user(self):
        """Test fetching demo user profile"""
        response = requests.get(f"{BASE_URL}/api/v1/user-accounts/profile/demo_user")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "user_id" in data
        assert data["user_id"] == "demo_user"
        assert "accounts" in data
        assert "accounts_count" in data
        assert "can_add_more" in data
        assert "max_accounts" in data
        assert data["max_accounts"] == 3
        print(f"Profile fetched: {data['accounts_count']} accounts linked")
    
    def test_get_profile_new_user(self):
        """Test creating new user profile"""
        response = requests.get(f"{BASE_URL}/api/v1/user-accounts/profile/test_new_user_123")
        assert response.status_code == 200
        
        data = response.json()
        assert data["user_id"] == "test_new_user_123"
        assert data["accounts_count"] == 0
        assert data["can_add_more"] == True
        print("New user profile created successfully")
    
    def test_profile_has_linked_account(self):
        """Test that demo user has at least one linked account"""
        response = requests.get(f"{BASE_URL}/api/v1/user-accounts/profile/demo_user")
        assert response.status_code == 200
        
        data = response.json()
        accounts = data["accounts"]
        assert len(accounts) >= 1, "Demo user should have at least 1 linked account"
        
        # Verify account structure
        account = accounts[0]
        required_fields = ["account_id", "broker_id", "broker_name", "server", "account_number"]
        for field in required_fields:
            assert field in account, f"Account missing {field}"
        print(f"Verified linked account: {account['broker_name']} - {account['account_number']}")


class TestLinkAccount:
    """Tests for linking MT5/MT4 accounts"""
    
    def test_link_account_success(self):
        """Test linking a new account"""
        # Use a test user to avoid hitting limit
        params = {
            "broker_id": "exness",
            "broker_name": "Exness",
            "server": "ExnessReal2",
            "account_number": f"TEST_{date.today().strftime('%Y%m%d')}",
            "investor_password": "testpass123"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/user-accounts/link-account/test_link_user",
            params=params
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data["success"] == True
        assert "account" in data
        assert "accounts_remaining" in data
        print(f"Account linked: {data['message']}")
    
    def test_link_duplicate_account_fails(self):
        """Test that linking same account twice fails"""
        params = {
            "broker_id": "icmarkets",
            "broker_name": "IC Markets",
            "server": "ICMarketsSC-Demo",
            "account_number": "12345678",  # Same as demo user's account
            "investor_password": "testpass123"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/user-accounts/link-account/demo_user",
            params=params
        )
        
        # Should fail since this account is already linked
        assert response.status_code == 400
        data = response.json()
        assert "already linked" in data["detail"].lower()
        print("Duplicate account correctly rejected")
    
    def test_max_accounts_limit(self):
        """Test that max 3 accounts can be linked"""
        # First, link 3 accounts to a test user
        test_user = "test_max_accounts_user"
        
        for i in range(4):
            params = {
                "broker_id": f"broker_{i}",
                "broker_name": f"Test Broker {i}",
                "server": f"Server{i}",
                "account_number": f"ACC{i}12345",
                "investor_password": "testpass"
            }
            
            response = requests.post(
                f"{BASE_URL}/api/v1/user-accounts/link-account/{test_user}",
                params=params
            )
            
            if i < 3:
                assert response.status_code == 200, f"Account {i} should link successfully"
            else:
                assert response.status_code == 400, "4th account should be rejected"
                assert "Maximum" in response.json()["detail"]
                print("Max accounts limit enforced correctly")


class TestDatePresets:
    """Tests for date range presets"""
    
    def test_get_date_presets(self):
        """Test fetching date presets"""
        response = requests.get(f"{BASE_URL}/api/v1/user-accounts/date-presets")
        assert response.status_code == 200
        
        data = response.json()
        assert "presets" in data
        presets = data["presets"]
        assert len(presets) >= 8, "Should have at least 8 presets"
        
        # Verify preset structure
        for preset in presets:
            assert "id" in preset
            assert "label" in preset
            assert "start_date" in preset
            assert "end_date" in preset
        
        # Verify specific presets exist
        preset_ids = [p["id"] for p in presets]
        assert "today" in preset_ids
        assert "yesterday" in preset_ids
        assert "week" in preset_ids
        assert "month" in preset_ids
        assert "last_30" in preset_ids
        print(f"Found {len(presets)} date presets")
    
    def test_preset_dates_are_valid(self):
        """Test that preset dates are properly formatted"""
        response = requests.get(f"{BASE_URL}/api/v1/user-accounts/date-presets")
        data = response.json()
        
        today = date.today()
        
        for preset in data["presets"]:
            start = date.fromisoformat(preset["start_date"])
            end = date.fromisoformat(preset["end_date"])
            
            # Start should be before or equal to end
            assert start <= end, f"Preset {preset['id']}: start > end"
            
            # End should not be in the future
            assert end <= today, f"Preset {preset['id']}: end date in future"
        
        print("All preset dates are valid")


class TestAccountData:
    """Tests for account trading data retrieval"""
    
    def test_get_account_data_success(self):
        """Test fetching trading data for linked account"""
        today = date.today()
        start = (today - timedelta(days=30)).isoformat()
        end = today.isoformat()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": start,
                "end_date": end,
                "user_id": "demo_user"
            }
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        
        # Verify structure
        assert "account_id" in data
        assert "broker_name" in data
        assert "date_range" in data
        assert "summary" in data
        assert "daily_data" in data
        assert "activity_stats" in data
        assert "behavior_snapshot" in data
        assert "recent_trades" in data
        
        print(f"Account data fetched: {data['summary']['total_trades']} trades")
    
    def test_account_data_summary_fields(self):
        """Test that summary contains required fields"""
        today = date.today()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": (today - timedelta(days=7)).isoformat(),
                "end_date": today.isoformat(),
                "user_id": "demo_user"
            }
        )
        
        assert response.status_code == 200
        summary = response.json()["summary"]
        
        required_fields = [
            "total_pnl", "total_broker_cost", "total_trades",
            "total_wins", "total_losses", "win_rate", "trading_days"
        ]
        
        for field in required_fields:
            assert field in summary, f"Summary missing {field}"
        
        # Win rate should be between 0 and 100
        assert 0 <= summary["win_rate"] <= 100
        
        print(f"Summary: P/L=${summary['total_pnl']}, Win Rate={summary['win_rate']}%")
    
    def test_account_data_daily_breakdown(self):
        """Test daily trading data structure"""
        today = date.today()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": (today - timedelta(days=14)).isoformat(),
                "end_date": today.isoformat()
            }
        )
        
        assert response.status_code == 200
        daily_data = response.json()["daily_data"]
        
        assert len(daily_data) > 0, "Should have daily data"
        
        # Check daily record structure
        for day in daily_data[:3]:
            assert "date" in day
            assert "trades_count" in day
            assert "net_pnl" in day
            assert "total_broker_cost" in day
            assert "win_rate" in day
        
        print(f"Daily data: {len(daily_data)} days")
    
    def test_account_data_activity_stats(self):
        """Test trading activity statistics"""
        today = date.today()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": (today - timedelta(days=30)).isoformat(),
                "end_date": today.isoformat()
            }
        )
        
        assert response.status_code == 200
        stats = response.json()["activity_stats"]
        
        assert "total_trades" in stats
        assert "most_traded_symbol" in stats
        assert "asian_session_trades" in stats
        assert "london_session_trades" in stats
        assert "ny_session_trades" in stats
        
        print(f"Activity: {stats['total_trades']} trades, Most traded: {stats['most_traded_symbol']}")
    
    def test_account_data_behavior_snapshot(self):
        """Test behavior snapshot statistics"""
        today = date.today()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": (today - timedelta(days=30)).isoformat(),
                "end_date": today.isoformat()
            }
        )
        
        assert response.status_code == 200
        behavior = response.json()["behavior_snapshot"]
        
        required_fields = [
            "max_win_streak", "max_loss_streak",
            "avg_holding_time_mins", "profit_factor",
            "risk_reward_ratio", "warnings"
        ]
        
        for field in required_fields:
            assert field in behavior, f"Behavior missing {field}"
        
        assert isinstance(behavior["warnings"], list)
        print(f"Behavior: Win streak={behavior['max_win_streak']}, PF={behavior['profit_factor']}")
    
    def test_account_data_date_validation(self):
        """Test date range validation"""
        today = date.today()
        
        # Start date after end date should fail
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": today.isoformat(),
                "end_date": (today - timedelta(days=7)).isoformat()
            }
        )
        
        assert response.status_code == 400
        assert "before" in response.json()["detail"].lower()
        print("Date validation working correctly")
    
    def test_account_data_max_range(self):
        """Test that range over 365 days is rejected"""
        today = date.today()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": (today - timedelta(days=400)).isoformat(),
                "end_date": today.isoformat()
            }
        )
        
        assert response.status_code == 400
        assert "365" in response.json()["detail"]
        print("Max date range enforced correctly")


class TestRecentTrades:
    """Tests for recent trades data"""
    
    def test_recent_trades_returned(self):
        """Test that recent trades are included in response"""
        today = date.today()
        
        response = requests.get(
            f"{BASE_URL}/api/v1/user-accounts/account-data/acc_demo_user_1",
            params={
                "start_date": (today - timedelta(days=30)).isoformat(),
                "end_date": today.isoformat()
            }
        )
        
        assert response.status_code == 200
        trades = response.json()["recent_trades"]
        
        assert len(trades) <= 20, "Should return max 20 recent trades"
        
        if len(trades) > 0:
            trade = trades[0]
            required_fields = ["ticket", "symbol", "type", "volume", "profit"]
            for field in required_fields:
                assert field in trade, f"Trade missing {field}"
            
            assert trade["type"] in ["BUY", "SELL"]
        
        print(f"Recent trades: {len(trades)} trades returned")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
