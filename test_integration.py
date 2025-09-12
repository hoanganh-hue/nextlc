#!/usr/bin/env python3
"""
Integration Test for VSS Data Collector
Test tất cả các module và integration
"""

import asyncio
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import logging
from code.vss_auto_collector import VSSDataCollector
from code.config_manager import VSSConfigManager
from code.province_iterator import ProvinceIterator
from code.error_handler import VSSErrorHandler
from code.data_storage import VSSDataStorage
from code.data_validator import VSSDataValidator
from code.performance_optimizer import VSSPerformanceOptimizer
from code.progress_monitor import VSSProgressMonitor

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def test_individual_modules():
    """Test từng module riêng biệt"""
    logger.info("=== Testing Individual Modules ===")
    
    results = {}
    
    # Test 1: Config Manager
    try:
        cm = VSSConfigManager('config/vss_config.yaml')
        results['config_manager'] = cm.validate_config()
        logger.info(f"✅ ConfigManager: {results['config_manager']}")
    except Exception as e:
        results['config_manager'] = False
        logger.error(f"❌ ConfigManager failed: {e}")
    
    # Test 2: Province Iterator
    try:
        pi = ProvinceIterator('config/provinces.json')
        provinces = pi.get_processing_order('priority_first')
        results['province_iterator'] = len(provinces) > 0
        logger.info(f"✅ ProvinceIterator: Loaded {len(provinces)} provinces")
    except Exception as e:
        results['province_iterator'] = False
        logger.error(f"❌ ProvinceIterator failed: {e}")
    
    # Test 3: Error Handler
    try:
        eh = VSSErrorHandler()
        results['error_handler'] = True
        logger.info("✅ ErrorHandler: Initialized successfully")
    except Exception as e:
        results['error_handler'] = False
        logger.error(f"❌ ErrorHandler failed: {e}")
    
    # Test 4: Data Storage
    try:
        ds = VSSDataStorage()
        results['data_storage'] = True
        logger.info("✅ DataStorage: Initialized successfully")
    except Exception as e:
        results['data_storage'] = False
        logger.error(f"❌ DataStorage failed: {e}")
    
    # Test 5: Data Validator
    try:
        dv = VSSDataValidator()
        results['data_validator'] = True
        logger.info("✅ DataValidator: Initialized successfully")
    except Exception as e:
        results['data_validator'] = False
        logger.error(f"❌ DataValidator failed: {e}")
    
    # Test 6: Performance Optimizer
    try:
        po = VSSPerformanceOptimizer()
        results['performance_optimizer'] = True
        logger.info("✅ PerformanceOptimizer: Initialized successfully")
    except Exception as e:
        results['performance_optimizer'] = False
        logger.error(f"❌ PerformanceOptimizer failed: {e}")
    
    # Test 7: Progress Monitor
    try:
        pm = VSSProgressMonitor()
        results['progress_monitor'] = True
        logger.info("✅ ProgressMonitor: Initialized successfully")
    except Exception as e:
        results['progress_monitor'] = False
        logger.error(f"❌ ProgressMonitor failed: {e}")
    
    return results

async def test_main_collector():
    """Test main VSSDataCollector"""
    logger.info("\n=== Testing Main VSSDataCollector ===")
    
    try:
        # Initialize collector
        collector = VSSDataCollector(config_path="config/vss_config.yaml")
        logger.info("✅ VSSDataCollector initialized successfully")
        
        # Test collector components
        logger.info(f"Proxy config: {collector.proxy_config.host}:{collector.proxy_config.port}")
        logger.info(f"API config: {collector.api_config.base_url}")
        logger.info(f"Performance config: max_concurrent={collector.performance_config.max_concurrent_requests}")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ VSSDataCollector failed: {e}")
        return False

async def main():
    """Run all integration tests"""
    logger.info("Starting VSS Data Collector Integration Tests\n")
    
    # Test individual modules
    module_results = test_individual_modules()
    
    # Test main collector
    collector_result = await test_main_collector()
    
    # Summary
    logger.info("\n=== Integration Test Summary ===")
    
    all_modules_ok = all(module_results.values())
    logger.info(f"Individual modules: {'✅ ALL PASS' if all_modules_ok else '❌ SOME FAILED'}")
    
    for module, result in module_results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        logger.info(f"  - {module}: {status}")
    
    logger.info(f"Main collector: {'✅ PASS' if collector_result else '❌ FAIL'}")
    
    overall_success = all_modules_ok and collector_result
    
    if overall_success:
        logger.info("\n🎉 All integration tests passed! System ready for deployment.")
    else:
        logger.info("\n❌ Some integration tests failed. Please check errors above.")
    
    return overall_success

if __name__ == "__main__":
    try:
        success = asyncio.run(main())
        exit(0 if success else 1)
    except KeyboardInterrupt:
        logger.info("Integration tests interrupted by user")
        exit(1)
