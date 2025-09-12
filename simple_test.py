#!/usr/bin/env python3
"""
Simple Test for VSS System
Test basic functionality với proxy
"""

import asyncio
import aiohttp
import logging
import yaml
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Proxy configuration
PROXY_CONFIG = {
    'host': 'ip.mproxy.vn',
    'port': 12301,
    'username': 'beba111',
    'password': 'tDV5tkMchYUBMD'
}

class SimpleVSSCollector:
    """Simple VSS data collector for testing"""
    
    def __init__(self):
        self.proxy_url = f"http://{PROXY_CONFIG['username']}:{PROXY_CONFIG['password']}@{PROXY_CONFIG['host']}:{PROXY_CONFIG['port']}"
        self.base_url = 'http://vssapp.teca.vn:8088/'
        self.session = None
        
    async def get_session(self):
        """Get HTTP session with proxy"""
        if self.session is None or self.session.closed:
            timeout = aiohttp.ClientTimeout(total=30, connect=10)
            self.session = aiohttp.ClientSession(timeout=timeout)
        return self.session
    
    async def test_vss_endpoint(self, endpoint=''):
        """Test VSS endpoint"""
        try:
            url = f"{self.base_url}{endpoint}"
            session = await self.get_session()
            
            logger.info(f"Testing endpoint: {url}")
            
            async with session.get(url, proxy=self.proxy_url) as response:
                logger.info(f"Response status: {response.status}")
                logger.info(f"Response headers: {dict(response.headers)}")
                
                if response.status == 200:
                    content = await response.text()
                    logger.info(f"Response length: {len(content)} characters")
                    return True, content[:500]  # First 500 chars
                else:
                    return False, f"Status {response.status}"
                    
        except Exception as e:
            logger.error(f"Error testing endpoint {endpoint}: {e}")
            return False, str(e)
    
    async def collect_sample_data(self):
        """Collect sample data from VSS"""
        logger.info("Starting sample data collection...")
        
        results = {
            'timestamp': datetime.now().isoformat(),
            'endpoints_tested': [],
            'successful_requests': 0,
            'failed_requests': 0,
            'sample_data': {}
        }
        
        # Test different endpoints
        test_endpoints = [
            '',  # Base URL
            'api/',  # API endpoint
            'api/provinces',  # Provinces endpoint
            'health',  # Health check
        ]
        
        for endpoint in test_endpoints:
            success, data = await self.test_vss_endpoint(endpoint)
            
            endpoint_result = {
                'endpoint': endpoint,
                'success': success,
                'data_preview': data if success else None,
                'error': data if not success else None
            }
            
            results['endpoints_tested'].append(endpoint_result)
            
            if success:
                results['successful_requests'] += 1
                results['sample_data'][endpoint or 'root'] = data
            else:
                results['failed_requests'] += 1
            
            # Small delay between requests
            await asyncio.sleep(1)
        
        return results
    
    async def close(self):
        """Close session"""
        if self.session and not self.session.closed:
            await self.session.close()

async def main():
    """Main test function"""
    logger.info("=== Starting Simple VSS Test ===")
    
    collector = SimpleVSSCollector()
    
    try:
        # Collect sample data
        results = await collector.collect_sample_data()
        
        # Save results
        with open('data/simple_test_results.json', 'w', encoding='utf-8') as f:
            import json
            json.dump(results, f, indent=2, ensure_ascii=False)
        
        # Display summary
        logger.info("\n=== Test Results Summary ===")
        logger.info(f"Total endpoints tested: {len(results['endpoints_tested'])}")
        logger.info(f"Successful requests: {results['successful_requests']}")
        logger.info(f"Failed requests: {results['failed_requests']}")
        
        for endpoint_result in results['endpoints_tested']:
            status = "✅ SUCCESS" if endpoint_result['success'] else "❌ FAILED"
            endpoint = endpoint_result['endpoint'] or 'root'
            logger.info(f"  {endpoint}: {status}")
        
        if results['successful_requests'] > 0:
            logger.info("\n🎉 VSS system accessible! Basic data collection successful.")
            logger.info(f"Results saved to: data/simple_test_results.json")
            return True
        else:
            logger.warning("\n⚠️ No successful requests. Please check VSS endpoints.")
            return False
        
    except Exception as e:
        logger.error(f"Test failed with error: {e}")
        return False
        
    finally:
        await collector.close()

if __name__ == "__main__":
    try:
        success = asyncio.run(main())
        exit(0 if success else 1)
    except KeyboardInterrupt:
        logger.info("Test interrupted by user")
        exit(1)
