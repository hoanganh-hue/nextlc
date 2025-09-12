import asyncio
import logging
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from code.vss_auto_collector import VSSDataCollector

# Configure basic logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

async def main():
    logger.info("Starting VSS Data Collector example.")
    try:
        collector = VSSDataCollector(config_path="config/vss_config.yaml")
        
        # Example 1: Collect data for specific provinces and data types
        logger.info("\n--- Example 1: Collecting data for specific provinces (001, 031) and types (provinces, districts) ---")
        success_1 = await collector.start_collection(
            collection_strategy="priority_first",
            province_filter=["001", "031"], # Hà Nội, Hải Phòng
            data_types=["provinces", "districts"]
        )
        if success_1:
            logger.info("Example 1 completed successfully.")
        else:
            logger.warning("Example 1 finished with errors.")
        
        # Reset collector for next example (optional, depending on use case)
        # For a real application, you might re-initialize or have a different flow
        # For this example, we'll simulate a fresh start
        logger.info("\n--- Resetting collector for next example ---")
        await collector._cleanup_collection() # Clean up resources
        collector = VSSDataCollector(config_path="config/vss_config.yaml") # Re-initialize

        # Example 2: Collect all data types for all provinces using geographic strategy
        logger.info("\n--- Example 2: Collecting all data types for all provinces using geographic strategy ---")
        success_2 = await collector.start_collection(
            collection_strategy="geographic",
            province_filter=None, # Collect all provinces
            data_types=["provinces", "districts", "wards", "hospitals", "claims"]
        )
        if success_2:
            logger.info("Example 2 completed successfully.")
        else:
            logger.warning("Example 2 finished with errors.")

        logger.info("\n--- All examples finished. ---")

    except Exception as e:
        logger.critical(f"Critical error during VSS Data Collector example: {e}", exc_info=True)
        sys.exit(1)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Collection examples interrupted by user.")
