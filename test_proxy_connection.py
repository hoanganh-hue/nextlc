#!/usr/bin/env python3
"""
Proxy Connection Test
Test connectivity với proxy server ip.mproxy.vn:12301
"""

import asyncio
import aiohttp
import requests
import time
import logging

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

def test_proxy_sync():
    """Test proxy connection using requests (sync)"""
    try:
        proxy_url = f"http://{PROXY_CONFIG['username']}:{PROXY_CONFIG['password']}@{PROXY_CONFIG['host']}:{PROXY_CONFIG['port']}"
        proxies = {
            'http': proxy_url,
            'https': proxy_url
        }
        
        logger.info(f"Testing proxy connection: {PROXY_CONFIG['host']}:{PROXY_CONFIG['port']}")
        
        # Test with a simple HTTP request
        response = requests.get(
            'http://httpbin.org/ip', 
            proxies=proxies, 
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            logger.info(f"✅ Proxy connection successful! IP: {data.get('origin', 'Unknown')}")
            return True
        else:
            logger.error(f"❌ HTTP request failed with status: {response.status_code}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Proxy connection failed: {e}")
        return False

async def test_proxy_async():
    """Test proxy connection using aiohttp (async)"""
    try:
        proxy_url = f"http://{PROXY_CONFIG['username']}:{PROXY_CONFIG['password']}@{PROXY_CONFIG['host']}:{PROXY_CONFIG['port']}"
        
        logger.info("Testing async proxy connection...")
        
        timeout = aiohttp.ClientTimeout(total=10)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.get('http://httpbin.org/ip', proxy=proxy_url) as response:
                if response.status == 200:
                    data = await response.json()
                    logger.info(f"✅ Async proxy connection successful! IP: {data.get('origin', 'Unknown')}")
                    return True
                else:
                    logger.error(f"❌ Async HTTP request failed with status: {response.status}")
                    return False
                    
    except Exception as e:
        logger.error(f"❌ Async proxy connection failed: {e}")
        return False

def test_direct_connection():
    """Test direct connection without proxy"""
    try:
        logger.info("Testing direct connection (no proxy)...")
        response = requests.get('http://httpbin.org/ip', timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            logger.info(f"✅ Direct connection successful! IP: {data.get('origin', 'Unknown')}")
            return True
        else:
            logger.error(f"❌ Direct connection failed with status: {response.status_code}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Direct connection failed: {e}")
        return False

async def test_vss_endpoint_with_proxy():
    """Test VSS endpoint with proxy"""
    try:
        vss_url = 'http://vssapp.teca.vn:8088/'
        proxy_url = f"http://{PROXY_CONFIG['username']}:{PROXY_CONFIG['password']}@{PROXY_CONFIG['host']}:{PROXY_CONFIG['port']}"
        
        logger.info(f"Testing VSS endpoint with proxy: {vss_url}")
        
        timeout = aiohttp.ClientTimeout(total=15)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.get(vss_url, proxy=proxy_url) as response:
                logger.info(f"VSS endpoint response status: {response.status}")
                if response.status in [200, 404, 403]:  # Any response is good
                    logger.info("✅ VSS endpoint accessible through proxy!")
                    return True
                else:
                    logger.warning(f"⚠️ VSS endpoint returned status: {response.status}")
                    return False
                    
    except Exception as e:
        logger.error(f"❌ VSS endpoint test failed: {e}")
        return False

async def main():
    """Run all connectivity tests"""
    logger.info("=== Starting Connectivity Tests ===")
    
    results = {
        'direct_connection': False,
        'sync_proxy': False,
        'async_proxy': False,
        'vss_endpoint': False
    }
    
    # Test 1: Direct connection
    logger.info("\n--- Test 1: Direct Connection ---")
    results['direct_connection'] = test_direct_connection()
    
    # Test 2: Sync proxy connection
    logger.info("\n--- Test 2: Sync Proxy Connection ---")
    results['sync_proxy'] = test_proxy_sync()
    
    # Test 3: Async proxy connection
    logger.info("\n--- Test 3: Async Proxy Connection ---")
    results['async_proxy'] = await test_proxy_async()
    
    # Test 4: VSS endpoint with proxy
    logger.info("\n--- Test 4: VSS Endpoint with Proxy ---")
    results['vss_endpoint'] = await test_vss_endpoint_with_proxy()
    
    # Summary
    logger.info("\n=== Test Results Summary ===")
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        logger.info(f"{test_name}: {status}")
    
    # Overall assessment
    proxy_working = results['sync_proxy'] or results['async_proxy']
    if proxy_working and results['vss_endpoint']:
        logger.info("\n🎉 All systems ready for data collection!")
        return True
    elif proxy_working:
        logger.info("\n⚠️ Proxy working but VSS endpoint issues detected")
        return True
    else:
        logger.info("\n❌ Proxy connectivity issues detected")
        return False

if __name__ == "__main__":
    try:
        success = asyncio.run(main())
        exit(0 if success else 1)
    except KeyboardInterrupt:
        logger.info("Test interrupted by user")
        exit(1)
