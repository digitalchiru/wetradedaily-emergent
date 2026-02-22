"""
Broker X-Ray API Tests
Tests for all broker-xray endpoints including:
- Suggested brokers listing and filtering
- Broker details and server info
- MT5 connection (demo mode)
- Community feed with like/upvote
- Account stats and history
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://trade-daily-report.preview.emergentagent.com')


class TestBrokerXRaySuggestedBrokers:
    """Tests for suggested brokers endpoints"""

    def test_get_suggested_brokers_list(self):
        """Test fetching suggested brokers list"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/suggested")
        assert response.status_code == 200
        
        data = response.json()
        assert "brokers" in data
        assert "total" in data
        assert "page" in data
        assert "page_size" in data
        assert len(data["brokers"]) > 0
        
        # Validate broker structure
        broker = data["brokers"][0]
        assert "id" in broker
        assert "name" in broker
        assert "regulation" in broker
        assert "rating" in broker
        assert "mt5_servers" in broker
        assert "trust_score" in broker

    def test_get_suggested_brokers_with_pagination(self):
        """Test pagination works correctly"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/suggested?page=1&page_size=3")
        assert response.status_code == 200
        
        data = response.json()
        assert data["page"] == 1
        assert data["page_size"] == 3
        assert len(data["brokers"]) <= 3

    def test_get_suggested_brokers_with_search(self):
        """Test searching brokers by name"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/suggested?search=IC")
        assert response.status_code == 200
        
        data = response.json()
        # Should find IC Markets
        broker_names = [b["name"] for b in data["brokers"]]
        assert any("IC" in name for name in broker_names)

    def test_get_suggested_brokers_with_tag_filter(self):
        """Test filtering brokers by tags"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/suggested?filter_tags=Forex")
        assert response.status_code == 200
        
        data = response.json()
        assert len(data["brokers"]) > 0
        # All brokers should have Forex tag
        for broker in data["brokers"]:
            tags_lower = [t.lower() for t in broker["tags"]]
            assert "forex" in tags_lower

    def test_get_suggested_brokers_sorting(self):
        """Test sorting brokers by rating descending"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/suggested?sort_by=rating&sort_order=desc")
        assert response.status_code == 200
        
        data = response.json()
        ratings = [b["rating"] for b in data["brokers"]]
        assert ratings == sorted(ratings, reverse=True)


class TestBrokerDetails:
    """Tests for broker details endpoints"""

    def test_get_broker_details_by_id(self):
        """Test fetching broker by ID"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/broker/ic-markets")
        assert response.status_code == 200
        
        broker = response.json()
        assert broker["id"] == "ic-markets"
        assert broker["name"] == "IC Markets"
        assert broker["rating"] >= 4.0
        assert len(broker["mt5_servers"]) > 0

    def test_get_broker_details_not_found(self):
        """Test 404 for non-existent broker"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/broker/nonexistent-broker")
        assert response.status_code == 404

    def test_get_broker_servers(self):
        """Test fetching broker servers"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/servers/ic-markets")
        assert response.status_code == 200
        
        data = response.json()
        assert data["broker_id"] == "ic-markets"
        assert data["broker_name"] == "IC Markets"
        assert "mt5_servers" in data
        assert "mt4_servers" in data
        assert len(data["mt5_servers"]) > 0

    def test_get_broker_servers_not_found(self):
        """Test 404 for non-existent broker servers"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/servers/nonexistent-broker")
        assert response.status_code == 404


class TestMT5Connection:
    """Tests for MT5 connection endpoints (MOCKED)"""

    def test_connect_mt5_success(self):
        """Test successful MT5 connection (demo mode)"""
        response = requests.post(
            f"{BASE_URL}/api/v1/broker-xray/connect",
            json={
                "broker_name": "IC Markets",
                "server": "ICMarkets-MT5",
                "account_id": "51234567",
                "investor_password": "demopass123"
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "connection_id" in data
        assert "account_info" in data
        assert data["account_info"]["login"] == "51234567"
        assert data["account_info"]["server"] == "ICMarkets-MT5"
        assert data["account_info"]["balance"] > 0

    def test_connect_mt5_invalid_broker(self):
        """Test connection with invalid broker name"""
        response = requests.post(
            f"{BASE_URL}/api/v1/broker-xray/connect",
            json={
                "broker_name": "Invalid Broker",
                "server": "SomeServer",
                "account_id": "12345",
                "investor_password": "pass"
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == False
        assert "not found" in data["message"].lower()

    def test_connect_mt5_invalid_server(self):
        """Test connection with invalid server"""
        response = requests.post(
            f"{BASE_URL}/api/v1/broker-xray/connect",
            json={
                "broker_name": "IC Markets",
                "server": "Invalid-Server",
                "account_id": "12345",
                "investor_password": "pass"
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == False
        assert "server" in data["message"].lower()

    def test_connect_mt5_broker_without_mt5_support(self):
        """Test connection with broker that doesn't support MT5"""
        response = requests.post(
            f"{BASE_URL}/api/v1/broker-xray/connect",
            json={
                "broker_name": "Zerodha",
                "server": "SomeServer",
                "account_id": "12345",
                "investor_password": "pass"
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == False


class TestAccountStats:
    """Tests for account statistics endpoints (MOCKED)"""

    def test_get_account_stats(self):
        """Test fetching trading stats"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/account/conn_test123/stats")
        assert response.status_code == 200
        
        data = response.json()
        assert "total_trades" in data
        assert "winning_trades" in data
        assert "losing_trades" in data
        assert "win_rate" in data
        assert "net_profit" in data
        assert data["total_trades"] > 0
        assert data["win_rate"] > 0

    def test_get_trade_history(self):
        """Test fetching trade history"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/account/conn_test123/history?page=1&page_size=10")
        assert response.status_code == 200
        
        data = response.json()
        assert "trades" in data
        assert "page" in data
        assert "page_size" in data
        assert len(data["trades"]) > 0
        
        # Validate trade structure
        trade = data["trades"][0]
        assert "ticket" in trade
        assert "symbol" in trade
        assert "type" in trade
        assert "profit" in trade


class TestCommunityFeed:
    """Tests for community feed endpoints"""

    def test_get_community_feed(self):
        """Test fetching community feed"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/community/feed")
        assert response.status_code == 200
        
        data = response.json()
        assert "posts" in data
        assert "trending_setups" in data
        assert "trending_brokers" in data
        assert "top_performers" in data
        assert len(data["posts"]) > 0
        
        # Check post structure
        post = data["posts"][0]
        assert "id" in post
        assert "author" in post
        assert "title" in post
        assert "likes" in post
        assert "upvotes" in post

    def test_community_feed_pagination(self):
        """Test community feed pagination"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/community/feed?page=1&page_size=2")
        assert response.status_code == 200
        
        data = response.json()
        assert len(data["posts"]) <= 2

    def test_like_post(self):
        """Test liking a community post"""
        response = requests.post(f"{BASE_URL}/api/v1/broker-xray/community/post/post-1/like")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "new_likes" in data
        assert data["new_likes"] > 0

    def test_upvote_post(self):
        """Test upvoting a community post"""
        response = requests.post(f"{BASE_URL}/api/v1/broker-xray/community/post/post-2/upvote")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "new_upvotes" in data

    def test_like_post_not_found(self):
        """Test liking non-existent post"""
        response = requests.post(f"{BASE_URL}/api/v1/broker-xray/community/post/invalid-post/like")
        assert response.status_code == 404

    def test_upvote_post_not_found(self):
        """Test upvoting non-existent post"""
        response = requests.post(f"{BASE_URL}/api/v1/broker-xray/community/post/invalid-post/upvote")
        assert response.status_code == 404


class TestUserConnections:
    """Tests for user connections endpoints"""

    def test_get_user_connections(self):
        """Test getting user's broker connections"""
        response = requests.get(f"{BASE_URL}/api/v1/broker-xray/user/connections?user_id=test_user")
        assert response.status_code == 200
        
        data = response.json()
        assert "user_id" in data
        assert "connections" in data
        assert isinstance(data["connections"], list)

    def test_disconnect_account(self):
        """Test disconnecting a broker account"""
        response = requests.delete(f"{BASE_URL}/api/v1/broker-xray/user/connections/conn_test123")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True


class TestHealthCheck:
    """Basic health check tests"""

    def test_api_health(self):
        """Test API health endpoint"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
