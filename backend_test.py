#!/usr/bin/env python3
"""
WeTradeDaily Backend API Test Suite
Tests all backend endpoints according to test_result.md requirements
"""

import requests
import json
import uuid
from datetime import datetime
import sys
import os

# Test Configuration
BASE_URL = "https://smc-analyzer-preview.preview.emergentagent.com"  # From frontend/.env
API_BASE = f"{BASE_URL}/api"

# Expected symbols from market.py
EXPECTED_SYMBOLS = ["BTCUSD", "XAUUSD", "EURUSD", "NIFTY", "US30", "GBPUSD", "USDJPY"]

class BackendTester:
    def __init__(self):
        self.passed_tests = 0
        self.failed_tests = 0
        self.test_results = []
        
    def log_result(self, test_name, status, details="", error=""):
        """Log test result"""
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "error": error,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        if status == "PASS":
            self.passed_tests += 1
            print(f"✅ {test_name}: {details}")
        else:
            self.failed_tests += 1
            print(f"❌ {test_name}: {error}")
            if details:
                print(f"   Details: {details}")
    
    def test_health_check(self):
        """Test GET /api/v1/health"""
        try:
            response = requests.get(f"{API_BASE}/v1/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "healthy":
                    self.log_result(
                        "Health Check", 
                        "PASS", 
                        f"Returned healthy status, service: {data.get('service', 'N/A')}"
                    )
                    return True
                else:
                    self.log_result(
                        "Health Check", 
                        "FAIL", 
                        f"Response: {data}",
                        "Status is not 'healthy'"
                    )
            else:
                self.log_result(
                    "Health Check", 
                    "FAIL", 
                    f"Response: {response.text}",
                    f"HTTP {response.status_code}"
                )
        except Exception as e:
            self.log_result("Health Check", "FAIL", "", f"Request failed: {str(e)}")
        return False
    
    def test_market_ticker(self):
        """Test GET /api/v1/market/ticker - Should return 7 symbols"""
        try:
            response = requests.get(f"{API_BASE}/v1/market/ticker", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                tickers = data.get("tickers", [])
                
                if len(tickers) == 7:
                    symbols = [ticker.get("symbol") for ticker in tickers]
                    missing_symbols = [s for s in EXPECTED_SYMBOLS if s not in symbols]
                    
                    if not missing_symbols:
                        # Check data structure
                        first_ticker = tickers[0]
                        required_fields = ["symbol", "price", "change", "change_percent", "high_24h", "low_24h", "volume"]
                        missing_fields = [f for f in required_fields if f not in first_ticker]
                        
                        if not missing_fields:
                            self.log_result(
                                "Market Ticker", 
                                "PASS", 
                                f"All 7 symbols returned with complete data: {symbols}"
                            )
                            return True
                        else:
                            self.log_result(
                                "Market Ticker", 
                                "FAIL", 
                                f"Symbols: {symbols}",
                                f"Missing fields in ticker data: {missing_fields}"
                            )
                    else:
                        self.log_result(
                            "Market Ticker", 
                            "FAIL", 
                            f"Got symbols: {symbols}",
                            f"Missing expected symbols: {missing_symbols}"
                        )
                else:
                    self.log_result(
                        "Market Ticker", 
                        "FAIL", 
                        f"Got {len(tickers)} tickers",
                        f"Expected 7 symbols, got {len(tickers)}"
                    )
            else:
                self.log_result(
                    "Market Ticker", 
                    "FAIL", 
                    f"Response: {response.text}",
                    f"HTTP {response.status_code}"
                )
        except Exception as e:
            self.log_result("Market Ticker", "FAIL", "", f"Request failed: {str(e)}")
        return False
    
    def test_market_structure(self):
        """Test GET /api/v1/market/structure/BTCUSD"""
        try:
            response = requests.get(f"{API_BASE}/v1/market/structure/BTCUSD", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                required_fields = ["symbol", "timeframe", "bias", "trend", "key_levels", "confidence_score"]
                missing_fields = [f for f in required_fields if f not in data]
                
                if not missing_fields:
                    if (data["symbol"] == "BTCUSD" and 
                        data["bias"] in ["Bullish", "Bearish", "Neutral"] and
                        isinstance(data["key_levels"], list) and
                        0 <= data["confidence_score"] <= 100):
                        
                        self.log_result(
                            "Market Structure", 
                            "PASS", 
                            f"SMC analysis for BTCUSD - Bias: {data['bias']}, Confidence: {data['confidence_score']}%"
                        )
                        return True
                    else:
                        self.log_result(
                            "Market Structure", 
                            "FAIL", 
                            f"Data structure issues: {data}",
                            "Invalid field values"
                        )
                else:
                    self.log_result(
                        "Market Structure", 
                        "FAIL", 
                        f"Response: {data}",
                        f"Missing required fields: {missing_fields}"
                    )
            else:
                self.log_result(
                    "Market Structure", 
                    "FAIL", 
                    f"Response: {response.text}",
                    f"HTTP {response.status_code}"
                )
        except Exception as e:
            self.log_result("Market Structure", "FAIL", "", f"Request failed: {str(e)}")
        return False
    
    def test_liquidity_zones(self):
        """Test GET /api/v1/market/liquidity/BTCUSD"""
        try:
            response = requests.get(f"{API_BASE}/v1/market/liquidity/BTCUSD", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                required_fields = ["symbol", "timeframe", "liquidity_zones"]
                missing_fields = [f for f in required_fields if f not in data]
                
                if not missing_fields:
                    if (data["symbol"] == "BTCUSD" and
                        isinstance(data["liquidity_zones"], list) and
                        len(data["liquidity_zones"]) > 0):
                        
                        # Check structure of first liquidity zone
                        first_zone = data["liquidity_zones"][0]
                        zone_fields = ["symbol", "timeframe", "type", "price_low", "price_high", "strength", "swept"]
                        missing_zone_fields = [f for f in zone_fields if f not in first_zone]
                        
                        if not missing_zone_fields:
                            self.log_result(
                                "Liquidity Zones", 
                                "PASS", 
                                f"Found {len(data['liquidity_zones'])} liquidity zones for BTCUSD"
                            )
                            return True
                        else:
                            self.log_result(
                                "Liquidity Zones", 
                                "FAIL", 
                                f"Zone data: {first_zone}",
                                f"Missing zone fields: {missing_zone_fields}"
                            )
                    else:
                        self.log_result(
                            "Liquidity Zones", 
                            "FAIL", 
                            f"Response: {data}",
                            "Invalid structure or empty liquidity zones"
                        )
                else:
                    self.log_result(
                        "Liquidity Zones", 
                        "FAIL", 
                        f"Response: {data}",
                        f"Missing required fields: {missing_fields}"
                    )
            else:
                self.log_result(
                    "Liquidity Zones", 
                    "FAIL", 
                    f"Response: {response.text}",
                    f"HTTP {response.status_code}"
                )
        except Exception as e:
            self.log_result("Liquidity Zones", "FAIL", "", f"Request failed: {str(e)}")
        return False
    
    def test_analytics_event(self):
        """Test POST /api/v1/analytics/event"""
        try:
            test_event = {
                "session_id": "test123",
                "event_type": "page_view",
                "event_name": "landing",
                "event_data": {"test": True},
                "page_url": "/",
                "referrer": "direct"
            }
            
            response = requests.post(
                f"{API_BASE}/v1/analytics/event", 
                json=test_event,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get("success") and data.get("event_id"):
                    self.log_result(
                        "Analytics Event", 
                        "PASS", 
                        f"Event tracked successfully, ID: {data['event_id']}"
                    )
                    return True
                else:
                    self.log_result(
                        "Analytics Event", 
                        "FAIL", 
                        f"Response: {data}",
                        "Missing success or event_id in response"
                    )
            else:
                self.log_result(
                    "Analytics Event", 
                    "FAIL", 
                    f"Request body: {test_event}",
                    f"HTTP {response.status_code}: {response.text}"
                )
        except Exception as e:
            self.log_result("Analytics Event", "FAIL", "", f"Request failed: {str(e)}")
        return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print(f"🚀 Starting WeTradeDaily Backend API Tests")
        print(f"📡 Base URL: {BASE_URL}")
        print(f"🔗 API Base: {API_BASE}")
        print("-" * 60)
        
        # Run tests in order
        self.test_health_check()
        self.test_market_ticker()
        self.test_market_structure()  
        self.test_liquidity_zones()
        self.test_analytics_event()
        
        print("-" * 60)
        print(f"📊 Test Summary: {self.passed_tests} passed, {self.failed_tests} failed")
        
        if self.failed_tests > 0:
            print("\n🔍 Failed Tests Details:")
            for result in self.test_results:
                if result["status"] == "FAIL":
                    print(f"   • {result['test']}: {result['error']}")
        
        return self.failed_tests == 0
    
    def get_detailed_report(self):
        """Get detailed test report"""
        return {
            "summary": {
                "total_tests": len(self.test_results),
                "passed": self.passed_tests,
                "failed": self.failed_tests,
                "success_rate": f"{(self.passed_tests / len(self.test_results)) * 100:.1f}%" if self.test_results else "0%"
            },
            "results": self.test_results,
            "timestamp": datetime.now().isoformat()
        }

def main():
    """Main test runner"""
    tester = BackendTester()
    
    try:
        success = tester.run_all_tests()
        
        # Save detailed report
        report = tester.get_detailed_report()
        with open("/app/backend_test_report.json", "w") as f:
            json.dump(report, f, indent=2)
        
        print(f"\n📄 Detailed report saved to: /app/backend_test_report.json")
        
        if success:
            print("\n🎉 All tests passed! Backend is working correctly.")
            sys.exit(0)
        else:
            print("\n⚠️  Some tests failed. Check the details above.")
            sys.exit(1)
            
    except KeyboardInterrupt:
        print("\n🛑 Tests interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n💥 Unexpected error during testing: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()