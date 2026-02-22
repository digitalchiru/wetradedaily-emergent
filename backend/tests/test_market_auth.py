"""
Test suite for Market Data and Auth endpoints
Tests: health, market symbols, market status, auth session, auth me, 2fa, sessions
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestHealthEndpoint:
    """Health check endpoint tests"""
    
    def test_health_returns_200(self):
        """Test health endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/health")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
    def test_health_response_structure(self):
        """Test health response has correct structure"""
        response = requests.get(f"{BASE_URL}/api/v1/health")
        data = response.json()
        assert "status" in data, "Missing 'status' field"
        assert data["status"] == "healthy", f"Expected 'healthy', got {data['status']}"
        assert "service" in data, "Missing 'service' field"
        assert "version" in data, "Missing 'version' field"
        print(f"Health check passed: {data}")


class TestMarketSymbolsAPI:
    """Market symbols endpoint tests - /api/v1/market/symbols"""
    
    def test_symbols_returns_200(self):
        """Test symbols endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/market/symbols")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    
    def test_symbols_returns_list(self):
        """Test symbols endpoint returns list of symbols"""
        response = requests.get(f"{BASE_URL}/api/v1/market/symbols")
        data = response.json()
        assert "symbols" in data, "Missing 'symbols' field"
        assert isinstance(data["symbols"], list), "symbols should be a list"
        assert len(data["symbols"]) > 0, "symbols list should not be empty"
        assert "total" in data, "Missing 'total' field"
        print(f"Got {data['total']} symbols")
        
    def test_symbols_structure(self):
        """Test each symbol has required fields"""
        response = requests.get(f"{BASE_URL}/api/v1/market/symbols")
        data = response.json()
        for symbol in data["symbols"][:3]:  # Check first 3
            assert "symbol" in symbol, "Missing 'symbol' field"
            assert "name" in symbol, "Missing 'name' field"
            assert "market_type" in symbol, "Missing 'market_type' field"
            assert "provider" in symbol, "Missing 'provider' field"
        print(f"Symbol structure verified: {data['symbols'][0]}")
    
    def test_symbols_filter_by_crypto(self):
        """Test filtering symbols by crypto market type"""
        response = requests.get(f"{BASE_URL}/api/v1/market/symbols?market_type=crypto")
        data = response.json()
        assert response.status_code == 200
        for symbol in data["symbols"]:
            assert symbol["market_type"] == "crypto", f"Expected crypto, got {symbol['market_type']}"
        print(f"Crypto filter working: {len(data['symbols'])} crypto symbols")
    
    def test_symbols_filter_by_forex(self):
        """Test filtering symbols by forex market type"""
        response = requests.get(f"{BASE_URL}/api/v1/market/symbols?market_type=forex")
        data = response.json()
        assert response.status_code == 200
        for symbol in data["symbols"]:
            assert symbol["market_type"] == "forex", f"Expected forex, got {symbol['market_type']}"
        print(f"Forex filter working: {len(data['symbols'])} forex symbols")


class TestMarketStatusAPI:
    """Market status endpoint tests - /api/v1/market/status"""
    
    def test_status_returns_200(self):
        """Test market status endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/market/status")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
    def test_status_response_structure(self):
        """Test market status has correct structure"""
        response = requests.get(f"{BASE_URL}/api/v1/market/status")
        data = response.json()
        assert "status" in data, "Missing 'status' field"
        assert "providers" in data, "Missing 'providers' field"
        assert "binance" in data["providers"], "Missing 'providers.binance' field"
        assert "twelve_data" in data["providers"], "Missing 'providers.twelve_data' field"
        assert "timestamp" in data, "Missing 'timestamp' field"
        print(f"Market status: {data}")
        
    def test_status_shows_provider_state(self):
        """Test market status correctly reports provider states"""
        response = requests.get(f"{BASE_URL}/api/v1/market/status")
        data = response.json()
        # Note: Binance and Twelve Data are mocked/offline in test environment
        assert isinstance(data["providers"]["binance"], bool), "binance should be boolean"
        assert isinstance(data["providers"]["twelve_data"], bool), "twelve_data should be boolean"
        print(f"Provider states - Binance: {data['providers']['binance']}, TwelveData: {data['providers']['twelve_data']}")


class TestAuthSessionAPI:
    """Auth session endpoint tests - /api/v1/auth/session"""
    
    def test_session_requires_session_id(self):
        """Test session exchange requires session_id"""
        response = requests.post(
            f"{BASE_URL}/api/v1/auth/session",
            json={},
            headers={"Content-Type": "application/json"}
        )
        # Should fail without session_id
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        
    def test_session_invalid_session_id(self):
        """Test session exchange with invalid session_id"""
        response = requests.post(
            f"{BASE_URL}/api/v1/auth/session",
            json={"session_id": "invalid_session_123"},
            headers={"Content-Type": "application/json"}
        )
        # Should fail with invalid session_id - either 401 or 503
        assert response.status_code in [401, 503], f"Expected 401/503, got {response.status_code}"
        print(f"Invalid session_id correctly rejected: {response.status_code}")


class TestAuthMeAPI:
    """Auth me endpoint tests - /api/v1/auth/me"""
    
    def test_me_requires_auth(self):
        """Test /me endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/v1/auth/me")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        
    def test_me_with_invalid_token(self):
        """Test /me endpoint rejects invalid token"""
        response = requests.get(
            f"{BASE_URL}/api/v1/auth/me",
            headers={"Authorization": "Bearer invalid_token_123"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        data = response.json()
        assert "detail" in data, "Missing error detail"
        print(f"Invalid token correctly rejected: {data}")


class TestAuth2FAAPI:
    """Auth 2FA endpoints tests"""
    
    def test_2fa_setup_requires_auth(self):
        """Test 2FA setup requires authentication"""
        response = requests.post(f"{BASE_URL}/api/v1/auth/2fa/setup")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        
    def test_2fa_verify_requires_params(self):
        """Test 2FA verify requires user_id and code"""
        response = requests.post(
            f"{BASE_URL}/api/v1/auth/2fa/verify",
            json={},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        
    def test_2fa_verify_with_invalid_user(self):
        """Test 2FA verify with invalid user_id"""
        response = requests.post(
            f"{BASE_URL}/api/v1/auth/2fa/verify",
            json={"user_id": "invalid_user", "code": "123456"},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"


class TestAuthSessionsAPI:
    """Auth sessions list endpoint tests - /api/v1/auth/sessions"""
    
    def test_sessions_requires_auth(self):
        """Test sessions endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/v1/auth/sessions")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        
    def test_sessions_with_invalid_token(self):
        """Test sessions endpoint rejects invalid token"""
        response = requests.get(
            f"{BASE_URL}/api/v1/auth/sessions",
            headers={"Authorization": "Bearer invalid_token"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"


class TestAuthLogout:
    """Auth logout endpoint tests"""
    
    def test_logout_works_without_session(self):
        """Test logout works even without active session"""
        response = requests.post(f"{BASE_URL}/api/v1/auth/logout")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("success") == True, "Logout should return success"
        print(f"Logout response: {data}")


class TestWebSocketStats:
    """WebSocket stats endpoint tests"""
    
    def test_ws_stats_returns_200(self):
        """Test WebSocket stats endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/v1/ws/stats")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
    def test_ws_stats_structure(self):
        """Test WebSocket stats has correct structure"""
        response = requests.get(f"{BASE_URL}/api/v1/ws/stats")
        data = response.json()
        assert "connections" in data, "Missing 'connections' field"
        assert "market_engine" in data, "Missing 'market_engine' field"
        print(f"WebSocket stats: {data}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
