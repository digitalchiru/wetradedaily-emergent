"""
Profile API Tests - User profile, trading rules, settings, billing, and security
Tests for Profile section: Profile management, Trading Rules questionnaire,
Connected Accounts, Settings (Privacy/Appearance/Notifications), Billing, Security
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestProfileEndpoints:
    """Profile API endpoint tests"""
    
    def test_get_profile(self):
        """Test GET /api/v1/profile - returns user profile"""
        response = requests.get(f"{BASE_URL}/api/v1/profile")
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert "email" in data
        assert "username" in data
        assert "display_name" in data
        assert "auth_method" in data
        assert "created_at" in data
        # Verify data types
        assert isinstance(data["email"], str)
        assert isinstance(data["display_name"], str)
        print(f"✓ Profile: {data['display_name']} ({data['email']})")
    
    def test_update_profile(self):
        """Test PUT /api/v1/profile - updates user profile"""
        # Get current profile
        current = requests.get(f"{BASE_URL}/api/v1/profile").json()
        
        # Update profile
        update_payload = {
            "display_name": "TEST_UpdatedTrader",
            "bio": "Test bio update"
        }
        response = requests.put(
            f"{BASE_URL}/api/v1/profile",
            json=update_payload
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["display_name"] == "TEST_UpdatedTrader"
        assert data["bio"] == "Test bio update"
        
        # Restore original
        requests.put(f"{BASE_URL}/api/v1/profile", json={
            "display_name": current["display_name"],
            "bio": current.get("bio", "")
        })
        print("✓ Profile update works")


class TestTradingRulesEndpoints:
    """Trading Rules API endpoint tests"""
    
    def test_get_trading_rules(self):
        """Test GET /api/v1/profile/trading-rules - returns trading rules"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/trading-rules")
        assert response.status_code == 200
        
        data = response.json()
        assert "max_risk_per_trade" in data
        assert "max_trades_per_day" in data
        assert "max_daily_loss" in data
        assert "max_losing_trades_per_day" in data
        assert "risk_reward_ratio" in data
        assert "trading_sessions" in data
        assert "preferred_pairs" in data
        
        # Validate types
        assert isinstance(data["max_risk_per_trade"], (int, float))
        assert isinstance(data["max_trades_per_day"], int)
        assert isinstance(data["trading_sessions"], list)
        assert isinstance(data["preferred_pairs"], list)
        print(f"✓ Trading Rules: Max Risk {data['max_risk_per_trade']}%, Max Trades {data['max_trades_per_day']}")
    
    def test_get_onboarding_questions(self):
        """Test GET /api/v1/profile/onboarding-questions - returns questionnaire"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/onboarding-questions")
        assert response.status_code == 200
        
        data = response.json()
        assert "questions" in data
        questions = data["questions"]
        assert len(questions) >= 5  # At least 5 questions
        
        # Verify question structure
        for q in questions:
            assert "id" in q
            assert "question" in q
            assert "type" in q
        print(f"✓ Onboarding: {len(questions)} questions returned")
    
    def test_update_trading_rules(self):
        """Test PUT /api/v1/profile/trading-rules - updates trading rules"""
        # Get current rules
        current = requests.get(f"{BASE_URL}/api/v1/profile/trading-rules").json()
        
        # Update rules
        update_payload = {
            "max_risk_per_trade": 3.0,
            "max_trades_per_day": 8
        }
        response = requests.put(
            f"{BASE_URL}/api/v1/profile/trading-rules",
            json=update_payload
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["max_risk_per_trade"] == 3.0
        assert data["max_trades_per_day"] == 8
        
        # Restore original
        requests.put(f"{BASE_URL}/api/v1/profile/trading-rules", json={
            "max_risk_per_trade": current["max_risk_per_trade"],
            "max_trades_per_day": current["max_trades_per_day"]
        })
        print("✓ Trading rules update works")


class TestConnectedAccountsEndpoints:
    """Connected Accounts API endpoint tests"""
    
    def test_get_connected_accounts(self):
        """Test GET /api/v1/profile/accounts - returns connected accounts list"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/accounts")
        assert response.status_code == 200
        
        data = response.json()
        assert "accounts" in data
        assert isinstance(data["accounts"], list)
        print(f"✓ Connected Accounts: {len(data['accounts'])} accounts")
    
    def test_add_and_remove_account(self):
        """Test POST & account management endpoints"""
        # Add account
        response = requests.post(
            f"{BASE_URL}/api/v1/profile/accounts",
            params={
                "broker": "TEST_Broker",
                "account_id": "TEST123",
                "platform": "MT5",
                "account_type": "Demo"
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "account" in data
        account_id = data["account"]["id"]
        print(f"✓ Account added: {account_id}")
        
        # Get account details
        response = requests.get(f"{BASE_URL}/api/v1/profile/accounts/{account_id}")
        assert response.status_code == 200
        account = response.json()
        assert account["broker"] == "TEST_Broker"
        print("✓ Account details retrieved")
        
        # Get financials
        response = requests.get(f"{BASE_URL}/api/v1/profile/accounts/{account_id}/financials")
        assert response.status_code == 200
        financials = response.json()
        assert "balance" in financials
        assert "equity" in financials
        print("✓ Account financials retrieved")
        
        # Disconnect account
        response = requests.post(f"{BASE_URL}/api/v1/profile/accounts/{account_id}/disconnect")
        assert response.status_code == 200
        print("✓ Account disconnected")
        
        # Reconnect account
        response = requests.post(f"{BASE_URL}/api/v1/profile/accounts/{account_id}/reconnect")
        assert response.status_code == 200
        print("✓ Account reconnected")


class TestPrivacySettingsEndpoints:
    """Privacy Settings API endpoint tests"""
    
    def test_get_privacy_settings(self):
        """Test GET /api/v1/profile/settings/privacy - returns privacy settings"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/settings/privacy")
        assert response.status_code == 200
        
        data = response.json()
        assert "show_total_pnl" in data
        assert "show_win_rate" in data
        assert "show_balance" in data
        assert "show_equity" in data
        assert "show_monthly_return" in data
        assert "show_drawdown" in data
        
        # All should be boolean
        assert isinstance(data["show_total_pnl"], bool)
        assert isinstance(data["show_balance"], bool)
        print(f"✓ Privacy Settings: PnL={data['show_total_pnl']}, Balance={data['show_balance']}")
    
    def test_update_privacy_settings(self):
        """Test PUT /api/v1/profile/settings/privacy - updates privacy settings"""
        # Get current
        current = requests.get(f"{BASE_URL}/api/v1/profile/settings/privacy").json()
        
        # Toggle a setting
        new_pnl_value = not current["show_total_pnl"]
        update_payload = {**current, "show_total_pnl": new_pnl_value}
        
        response = requests.put(
            f"{BASE_URL}/api/v1/profile/settings/privacy",
            json=update_payload
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["show_total_pnl"] == new_pnl_value
        
        # Restore original
        requests.put(f"{BASE_URL}/api/v1/profile/settings/privacy", json=current)
        print("✓ Privacy settings toggle works")


class TestAppearanceSettingsEndpoints:
    """Appearance Settings API endpoint tests"""
    
    def test_get_appearance_settings(self):
        """Test GET /api/v1/profile/settings/appearance - returns appearance settings"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/settings/appearance")
        assert response.status_code == 200
        
        data = response.json()
        assert "theme" in data
        assert "compact_mode" in data
        assert "show_animations" in data
        assert data["theme"] in ["dark", "light", "system"]
        print(f"✓ Appearance Settings: Theme={data['theme']}, Animations={data['show_animations']}")
    
    def test_update_appearance_settings(self):
        """Test PUT /api/v1/profile/settings/appearance - updates appearance"""
        # Get current
        current = requests.get(f"{BASE_URL}/api/v1/profile/settings/appearance").json()
        
        # Change theme
        new_theme = "light" if current["theme"] == "dark" else "dark"
        update_payload = {**current, "theme": new_theme}
        
        response = requests.put(
            f"{BASE_URL}/api/v1/profile/settings/appearance",
            json=update_payload
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["theme"] == new_theme
        
        # Restore original
        requests.put(f"{BASE_URL}/api/v1/profile/settings/appearance", json=current)
        print("✓ Appearance settings theme change works")


class TestNotificationSettingsEndpoints:
    """Notification Settings API endpoint tests"""
    
    def test_get_notification_settings(self):
        """Test GET /api/v1/profile/settings/notifications - returns notification settings"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/settings/notifications")
        assert response.status_code == 200
        
        data = response.json()
        assert "push_enabled" in data
        assert "trade_alerts" in data
        assert "community_alerts" in data
        assert "price_alerts" in data
        assert "daily_summary" in data
        print(f"✓ Notifications: Push={data['push_enabled']}, Trade={data['trade_alerts']}")
    
    def test_update_notification_settings(self):
        """Test PUT /api/v1/profile/settings/notifications - updates notifications"""
        # Get current
        current = requests.get(f"{BASE_URL}/api/v1/profile/settings/notifications").json()
        
        # Toggle push
        new_push = not current["push_enabled"]
        update_payload = {**current, "push_enabled": new_push}
        
        response = requests.put(
            f"{BASE_URL}/api/v1/profile/settings/notifications",
            json=update_payload
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["push_enabled"] == new_push
        
        # Restore original
        requests.put(f"{BASE_URL}/api/v1/profile/settings/notifications", json=current)
        print("✓ Notification settings toggle works")


class TestBillingEndpoints:
    """Billing API endpoint tests"""
    
    def test_get_billing_plans(self):
        """Test GET /api/v1/profile/billing/plans - returns available plans"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/billing/plans")
        assert response.status_code == 200
        
        data = response.json()
        assert "plans" in data
        plans = data["plans"]
        assert len(plans) >= 2  # Pro Monthly and Pro Quarterly
        
        # Verify plan structure
        for plan in plans:
            assert "id" in plan
            assert "name" in plan
            assert "price" in plan
            assert "features" in plan
        
        # Check specific plans
        plan_ids = [p["id"] for p in plans]
        assert "pro_monthly" in plan_ids
        assert "pro_quarterly" in plan_ids
        
        # Verify prices
        monthly = next(p for p in plans if p["id"] == "pro_monthly")
        quarterly = next(p for p in plans if p["id"] == "pro_quarterly")
        assert monthly["price"] == 14.99
        assert quarterly["price"] == 29.99
        print(f"✓ Billing Plans: {len(plans)} plans (Monthly ${monthly['price']}, Quarterly ${quarterly['price']})")
    
    def test_get_subscription(self):
        """Test GET /api/v1/profile/billing/subscription - returns current subscription"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/billing/subscription")
        assert response.status_code == 200
        
        data = response.json()
        assert "plan_type" in data
        assert "is_active" in data
        assert "auto_renew" in data
        print(f"✓ Subscription: Plan={data['plan_type']}, Active={data['is_active']}")
    
    def test_subscribe_to_plan(self):
        """Test POST /api/v1/profile/billing/subscribe/{plan_id} - subscribe"""
        response = requests.post(f"{BASE_URL}/api/v1/profile/billing/subscribe/pro_monthly")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "subscription" in data
        assert data["subscription"]["plan_type"] == "pro_monthly"
        assert data["subscription"]["is_active"] == True
        print("✓ Subscription to Pro Monthly works (MOCKED)")


class TestSecurityEndpoints:
    """Security API endpoint tests"""
    
    def test_get_security_info(self):
        """Test GET /api/v1/profile/security - returns security info"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/security")
        assert response.status_code == 200
        
        data = response.json()
        assert "auth_method" in data
        assert "email" in data
        assert "active_sessions" in data
        assert data["auth_method"] in ["email", "google"]
        assert isinstance(data["active_sessions"], list)
        print(f"✓ Security: Auth={data['auth_method']}, Sessions={len(data['active_sessions'])}")
    
    def test_get_active_sessions(self):
        """Test GET /api/v1/profile/security/sessions - returns sessions list"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/security/sessions")
        assert response.status_code == 200
        
        data = response.json()
        assert "sessions" in data
        sessions = data["sessions"]
        
        # Verify session structure
        for session in sessions:
            assert "id" in session
            assert "device_type" in session
            assert "device_name" in session
            assert "browser" in session
            assert "is_current" in session
        
        # There should be at least one current session
        current_sessions = [s for s in sessions if s["is_current"]]
        assert len(current_sessions) >= 1
        print(f"✓ Active Sessions: {len(sessions)} sessions")
    
    def test_revoke_non_current_session(self):
        """Test DELETE /api/v1/profile/security/sessions/{id} - revoke session"""
        # Get sessions
        sessions = requests.get(f"{BASE_URL}/api/v1/profile/security/sessions").json()["sessions"]
        
        # Find a non-current session
        non_current = [s for s in sessions if not s["is_current"]]
        if non_current:
            session_id = non_current[0]["id"]
            response = requests.delete(f"{BASE_URL}/api/v1/profile/security/sessions/{session_id}")
            assert response.status_code == 200
            data = response.json()
            assert data["success"] == True
            print(f"✓ Session {session_id} revoked")
        else:
            print("✓ No non-current sessions to revoke (skipped)")
    
    def test_cannot_revoke_current_session(self):
        """Test that revoking current session returns error"""
        # Get sessions
        sessions = requests.get(f"{BASE_URL}/api/v1/profile/security/sessions").json()["sessions"]
        
        # Find current session
        current = [s for s in sessions if s["is_current"]]
        if current:
            session_id = current[0]["id"]
            response = requests.delete(f"{BASE_URL}/api/v1/profile/security/sessions/{session_id}")
            assert response.status_code == 400  # Should fail
            print("✓ Current session cannot be revoked (correct behavior)")
    
    def test_change_password_validation(self):
        """Test POST /api/v1/profile/security/change-password - validation"""
        # Test password mismatch
        response = requests.post(
            f"{BASE_URL}/api/v1/profile/security/change-password",
            json={
                "current_password": "oldpassword",
                "new_password": "newpassword123",
                "confirm_password": "differentpassword"
            }
        )
        assert response.status_code == 400
        print("✓ Password mismatch validation works")
        
        # Test short password
        response = requests.post(
            f"{BASE_URL}/api/v1/profile/security/change-password",
            json={
                "current_password": "oldpassword",
                "new_password": "short",
                "confirm_password": "short"
            }
        )
        assert response.status_code == 400
        print("✓ Short password validation works")


class TestAllSettings:
    """Test combined settings endpoint"""
    
    def test_get_all_settings(self):
        """Test GET /api/v1/profile/settings - returns all settings"""
        response = requests.get(f"{BASE_URL}/api/v1/profile/settings")
        assert response.status_code == 200
        
        data = response.json()
        assert "trading_rules" in data
        assert "privacy" in data
        assert "appearance" in data
        assert "notifications" in data
        assert "subscription" in data
        print("✓ All settings retrieved in one call")


class TestPushNotifications:
    """Push notification endpoint tests"""
    
    def test_register_push_token(self):
        """Test POST /api/v1/profile/notifications/register-push"""
        response = requests.post(
            f"{BASE_URL}/api/v1/profile/notifications/register-push",
            params={"token": "test_token_123", "device_type": "web"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        print("✓ Push token registration works")
    
    def test_send_test_notification(self):
        """Test POST /api/v1/profile/notifications/test"""
        response = requests.post(f"{BASE_URL}/api/v1/profile/notifications/test")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "notification" in data
        print("✓ Test notification sent")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
