"""
Strategy Vault API Tests
Tests for strategies, access requests, licenses, and admin operations
"""

import pytest
import requests
import os
import uuid

# Get BASE_URL from environment variable
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test data prefix for cleanup
TEST_PREFIX = "TEST_"


class TestStrategiesEndpoints:
    """Tests for GET /api/v1/strategy-vault/strategies endpoints"""

    def test_get_all_strategies_returns_5_strategies(self):
        """Verify that GET /strategies returns exactly 5 strategies"""
        response = requests.get(f"{BASE_URL}/api/v1/strategy-vault/strategies")
        
        assert response.status_code == 200
        data = response.json()
        
        # Should have strategies array and total count
        assert "strategies" in data
        assert "total" in data
        assert data["total"] == 5
        assert len(data["strategies"]) == 5

    def test_strategies_have_required_metrics(self):
        """Verify each strategy has required metrics fields"""
        response = requests.get(f"{BASE_URL}/api/v1/strategy-vault/strategies")
        
        assert response.status_code == 200
        strategies = response.json()["strategies"]
        
        required_fields = [
            "strategy_id", "name", "strategy_type", "market_focus",
            "timeframe", "risk_level", "min_capital", "min_capital_display",
            "execution_type", "description", "metrics", "version"
        ]
        
        metrics_fields = [
            "return_30d", "max_drawdown", "win_rate", "profit_factor",
            "sharpe_ratio", "avg_rr", "trade_frequency", "max_consecutive_loss"
        ]
        
        for strategy in strategies:
            # Check all required top-level fields
            for field in required_fields:
                assert field in strategy, f"Missing field: {field} in strategy {strategy.get('name')}"
            
            # Check metrics sub-fields
            metrics = strategy.get("metrics", {})
            for metric_field in metrics_fields:
                assert metric_field in metrics, f"Missing metric: {metric_field} in strategy {strategy.get('name')}"

    def test_get_single_strategy_by_id(self):
        """Verify GET /strategies/{strategy_id} returns correct strategy"""
        strategy_id = "liquidity-breakout-pro"
        response = requests.get(f"{BASE_URL}/api/v1/strategy-vault/strategies/{strategy_id}")
        
        assert response.status_code == 200
        strategy = response.json()
        
        assert strategy["strategy_id"] == strategy_id
        assert strategy["name"] == "Liquidity Breakout Pro"
        assert strategy["risk_level"] == "Medium"

    def test_get_nonexistent_strategy_returns_404(self):
        """Verify GET /strategies/{invalid_id} returns 404"""
        response = requests.get(f"{BASE_URL}/api/v1/strategy-vault/strategies/invalid-strategy-id")
        
        assert response.status_code == 404


class TestVaultStatsEndpoint:
    """Tests for GET /api/v1/strategy-vault/stats endpoint"""

    def test_get_vault_stats(self):
        """Verify vault stats returns expected fields"""
        response = requests.get(f"{BASE_URL}/api/v1/strategy-vault/stats")
        
        assert response.status_code == 200
        stats = response.json()
        
        # Check required fields exist
        assert "strategies_count" in stats
        assert "avg_win_rate" in stats
        assert "ib_verified_percent" in stats
        assert "license_days" in stats
        assert "active_licenses" in stats
        assert "pending_requests" in stats
        
        # Verify values are reasonable
        assert stats["strategies_count"] == 5
        assert 50 <= stats["avg_win_rate"] <= 70
        assert stats["ib_verified_percent"] == 100
        assert stats["license_days"] == 15


class TestAccessRequestEndpoints:
    """Tests for access request submission and retrieval"""

    def test_submit_access_request_success(self):
        """Verify POST /request-access creates a new request"""
        test_email = f"{TEST_PREFIX}user_{uuid.uuid4().hex[:8]}@example.com"
        
        payload = {
            "strategy_id": "mean-reversion-alpha",
            "full_name": f"{TEST_PREFIX}Test User",
            "email": test_email,
            "telegram_id": "@testuser",
            "broker": "Exness",
            "account_type": "demo",
            "account_number": f"{uuid.uuid4().hex[:8]}",
            "account_size": "$5,000",
            "confirmed": True
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=payload
        )
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "request_id" in data
        assert data["request_id"].startswith("REQ-")
        
        # Verify the request is retrievable
        my_requests_response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/my-requests?email={test_email}"
        )
        assert my_requests_response.status_code == 200
        requests_data = my_requests_response.json()
        assert requests_data["total"] >= 1
        
        # Verify request data is persisted correctly
        created_request = next(
            (r for r in requests_data["requests"] if r["request_id"] == data["request_id"]), 
            None
        )
        assert created_request is not None
        assert created_request["email"] == test_email
        assert created_request["verification_status"] == "pending"

    def test_submit_access_request_without_confirmation_fails(self):
        """Verify request fails without confirmation checkbox"""
        payload = {
            "strategy_id": "mean-reversion-alpha",
            "full_name": f"{TEST_PREFIX}Test User",
            "email": f"{TEST_PREFIX}fail@example.com",
            "broker": "Exness",
            "account_type": "demo",
            "account_number": "12345678",
            "account_size": "$5,000",
            "confirmed": False
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=payload
        )
        
        assert response.status_code == 400
        assert "confirm" in response.json().get("detail", "").lower()

    def test_submit_access_request_invalid_strategy_fails(self):
        """Verify request fails for non-existent strategy"""
        payload = {
            "strategy_id": "nonexistent-strategy",
            "full_name": f"{TEST_PREFIX}Test User",
            "email": f"{TEST_PREFIX}invalid@example.com",
            "broker": "Exness",
            "account_type": "demo",
            "account_number": "12345678",
            "account_size": "$5,000",
            "confirmed": True
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=payload
        )
        
        assert response.status_code == 404

    def test_get_my_requests(self):
        """Verify GET /my-requests returns user's requests"""
        # Use known test email from test data
        test_email = "john@example.com"
        
        response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/my-requests?email={test_email}"
        )
        
        assert response.status_code == 200
        data = response.json()
        
        assert "requests" in data
        assert "total" in data
        assert isinstance(data["requests"], list)


class TestLicenseEndpoints:
    """Tests for license retrieval and download"""

    def test_get_my_licenses(self):
        """Verify GET /my-licenses returns user's licenses"""
        # Use known test email with existing license
        test_email = "john@example.com"
        
        response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/my-licenses?email={test_email}"
        )
        
        assert response.status_code == 200
        data = response.json()
        
        assert "licenses" in data
        assert "total" in data
        assert "active_count" in data
        assert data["total"] >= 1
        
        # Verify license has required fields
        if data["licenses"]:
            license = data["licenses"][0]
            required_fields = [
                "license_id", "user_email", "strategy_id", "strategy_name",
                "status", "activated_at", "expires_at", "days_remaining",
                "download_enabled", "download_count"
            ]
            for field in required_fields:
                assert field in license, f"Missing field: {field}"

    def test_download_license_generates_url(self):
        """Verify POST /licenses/{license_id}/download generates download URL"""
        # First get a valid license ID
        response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/my-licenses?email=john@example.com"
        )
        
        assert response.status_code == 200
        licenses = response.json()["licenses"]
        
        # Find an active license
        active_license = next((l for l in licenses if l["status"] == "active"), None)
        if not active_license:
            pytest.skip("No active license available for testing")
        
        # Try to download
        download_response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/licenses/{active_license['license_id']}/download"
        )
        
        assert download_response.status_code == 200
        data = download_response.json()
        
        assert data["success"] == True
        assert "download_url" in data
        assert data["expires_in_seconds"] == 300

    def test_download_nonexistent_license_returns_404(self):
        """Verify download fails for non-existent license"""
        response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/licenses/INVALID-LICENSE-ID/download"
        )
        
        assert response.status_code == 404


class TestAdminEndpoints:
    """Tests for admin approval and management endpoints"""

    def test_admin_get_all_requests(self):
        """Verify GET /admin/requests returns all access requests"""
        response = requests.get(f"{BASE_URL}/api/v1/strategy-vault/admin/requests")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "requests" in data
        assert "total" in data
        assert "pending_count" in data
        assert isinstance(data["requests"], list)

    def test_admin_filter_requests_by_status(self):
        """Verify admin can filter requests by status"""
        # Filter by pending
        pending_response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/admin/requests?status=pending"
        )
        assert pending_response.status_code == 200
        
        # Filter by approved
        approved_response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/admin/requests?status=approved"
        )
        assert approved_response.status_code == 200

    def test_admin_approve_and_create_license_flow(self):
        """Verify admin can approve request and license is created"""
        # 1. Create a new access request
        test_email = f"{TEST_PREFIX}approve_{uuid.uuid4().hex[:8]}@example.com"
        account_number = f"{uuid.uuid4().hex[:8]}"
        
        request_payload = {
            "strategy_id": "smart-structure-engine",
            "full_name": f"{TEST_PREFIX}Admin Test User",
            "email": test_email,
            "broker": "IC Markets",
            "account_type": "funded",
            "account_number": account_number,
            "account_size": "$10,000",
            "confirmed": True
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=request_payload
        )
        assert create_response.status_code == 200
        request_id = create_response.json()["request_id"]
        
        # 2. Approve the request
        approve_payload = {
            "request_id": request_id,
            "approve": True,
            "admin_notes": "Test approval via pytest",
            "license_days": 15
        }
        
        approve_response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/admin/approve",
            json=approve_payload
        )
        
        assert approve_response.status_code == 200
        approve_data = approve_response.json()
        
        assert approve_data["success"] == True
        assert "license_id" in approve_data
        assert approve_data["license_id"].startswith("LIC-")
        
        # 3. Verify license was created
        licenses_response = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/my-licenses?email={test_email}"
        )
        assert licenses_response.status_code == 200
        licenses = licenses_response.json()["licenses"]
        
        created_license = next(
            (l for l in licenses if l["license_id"] == approve_data["license_id"]), 
            None
        )
        assert created_license is not None
        assert created_license["status"] == "active"
        assert created_license["download_enabled"] == True

    def test_admin_reject_request(self):
        """Verify admin can reject a request"""
        # 1. Create a new access request
        test_email = f"{TEST_PREFIX}reject_{uuid.uuid4().hex[:8]}@example.com"
        
        request_payload = {
            "strategy_id": "trend-momentum-x",
            "full_name": f"{TEST_PREFIX}Reject Test User",
            "email": test_email,
            "broker": "Exness",
            "account_type": "demo",
            "account_number": f"{uuid.uuid4().hex[:8]}",
            "account_size": "$3,000",
            "confirmed": True
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=request_payload
        )
        assert create_response.status_code == 200
        request_id = create_response.json()["request_id"]
        
        # 2. Reject the request
        reject_payload = {
            "request_id": request_id,
            "approve": False,
            "admin_notes": "Test rejection - insufficient account size"
        }
        
        reject_response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/admin/approve",
            json=reject_payload
        )
        
        assert reject_response.status_code == 200
        reject_data = reject_response.json()
        
        assert reject_data["success"] == True
        assert "license_id" not in reject_data
        
        # 3. Verify request status updated
        my_requests = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/my-requests?email={test_email}"
        )
        request_data = next(
            (r for r in my_requests.json()["requests"] if r["request_id"] == request_id),
            None
        )
        assert request_data is not None
        assert request_data["verification_status"] == "rejected"

    def test_admin_approve_already_processed_request_fails(self):
        """Verify admin cannot re-approve already processed request"""
        # Get an existing approved request
        admin_requests = requests.get(
            f"{BASE_URL}/api/v1/strategy-vault/admin/requests?status=approved"
        )
        requests_list = admin_requests.json()["requests"]
        
        if not requests_list:
            pytest.skip("No approved requests to test with")
        
        approved_request_id = requests_list[0]["request_id"]
        
        # Try to approve again
        response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/admin/approve",
            json={
                "request_id": approved_request_id,
                "approve": True
            }
        )
        
        assert response.status_code == 400


class TestEdgeCases:
    """Tests for edge cases and validation"""

    def test_duplicate_pending_request_rejected(self):
        """Verify user cannot submit duplicate pending requests for same strategy"""
        test_email = f"{TEST_PREFIX}dup_{uuid.uuid4().hex[:8]}@example.com"
        
        payload = {
            "strategy_id": "session-scalper-v2",
            "full_name": f"{TEST_PREFIX}Dup Test User",
            "email": test_email,
            "broker": "XM",
            "account_type": "live",
            "account_number": "11112222",
            "account_size": "$7,000",
            "confirmed": True
        }
        
        # First request should succeed
        response1 = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=payload
        )
        assert response1.status_code == 200
        
        # Second request should fail
        response2 = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=payload
        )
        assert response2.status_code == 400
        assert "pending" in response2.json().get("detail", "").lower()

    def test_invalid_email_format_rejected(self):
        """Verify invalid email format is rejected"""
        payload = {
            "strategy_id": "mean-reversion-alpha",
            "full_name": f"{TEST_PREFIX}Invalid Email User",
            "email": "not-a-valid-email",
            "broker": "Exness",
            "account_type": "demo",
            "account_number": "12345678",
            "account_size": "$5,000",
            "confirmed": True
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/strategy-vault/request-access",
            json=payload
        )
        
        assert response.status_code == 422  # Validation error


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
