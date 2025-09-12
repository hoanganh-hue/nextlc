#!/usr/bin/env python3
"""
VSS BHXH Data Collection Main Script
Script chính để chạy hệ thống thu thập dữ liệu BHXH
"""
import sys
import os
import json
import logging
import argparse
from datetime import datetime

# Add code directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'code'))

from config import VSSConfig
from vss_bhxh_collector import VSSDataCollector

def setup_logging():
    """Setup logging configuration"""
    # Ensure logs directory exists
    VSSConfig.ensure_directories()
    
    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format=VSSConfig.LOGGING_CONFIG["format"],
        handlers=[
            logging.FileHandler(VSSConfig.LOGGING_CONFIG["file"], encoding='utf-8'),
            logging.StreamHandler(sys.stdout)
        ]
    )
    
    logger = logging.getLogger(__name__)
    logger.info("=" * 80)
    logger.info("🚀 KHỞI ĐỘNG VSS BHXH DATA COLLECTOR")
    logger.info("=" * 80)
    return logger

def main():
    """Main execution function"""
    parser = argparse.ArgumentParser(
        description="VSS BHXH Data Collector - Thu thập dữ liệu BHXH từ website VSS"
    )
    parser.add_argument(
        '--province', 
        type=str, 
        default="Hà Nội",
        help='Tên tỉnh thành cần thu thập dữ liệu (mặc định: Hà Nội)'
    )
    parser.add_argument(
        '--headless', 
        action='store_true', 
        default=True,
        help='Chạy browser ở chế độ headless (mặc định: True)'
    )
    parser.add_argument(
        '--no-proxy', 
        action='store_true',
        help='Không sử dụng proxy'
    )
    parser.add_argument(
        '--output-dir', 
        type=str, 
        default=VSSConfig.PATHS['output'],
        help=f'Thư mục output (mặc định: {VSSConfig.PATHS["output"]})'
    )
    parser.add_argument(
        '--max-records', 
        type=int, 
        default=10,
        help='Số lượng records tối đa để thu thập (mặc định: 10)'
    )
    
    args = parser.parse_args()
    
    # Setup logging
    logger = setup_logging()
    
    try:
        logger.info("🔧 CẤU HÌNH THU THẬP:")
        logger.info("   - Tỉnh thành: %s", args.province)
        logger.info("   - Headless mode: %s", args.headless)
        logger.info("   - Sử dụng proxy: %s", not args.no_proxy)
        logger.info("   - Thư mục output: %s", args.output_dir)
        logger.info("   - Max records: %d", args.max_records)
        
        # Find province info
        province_info = None
        for prov in VSSConfig.TEST_PROVINCES:
            if prov["name"].lower() == args.province.lower():
                province_info = prov
                break
        
        if not province_info:
            province_info = {"name": args.province, "code": "00"}
            logger.warning("⚠️  Không tìm thấy mã tỉnh, sử dụng mã mặc định: 00")
        
        logger.info("📍 Thông tin tỉnh: %s (Mã: %s)", province_info["name"], province_info["code"])
        
        # Initialize collector
        logger.info("🔄 Khởi tạo VSS Data Collector...")
        collector = VSSDataCollector(
            use_proxy=not args.no_proxy, 
            headless=args.headless
        )
        
        # Test connection first
        logger.info("🔍 Kiểm tra kết nối VSS...")
        if not collector.authenticator.test_connection():
            logger.error("❌ Không thể kết nối đến VSS")
            return 1
        
        logger.info("✅ Kết nối VSS thành công")
        
        # Generate sample queries for testing
        logger.info("📝 Tạo sample queries cho testing...")
        sample_queries = generate_test_queries(province_info, args.max_records)
        
        # Start data collection
        logger.info("🚀 Bắt đầu thu thập dữ liệu...")
        success = collector.collect_province_data(province_info, sample_queries)
        
        if not success:
            logger.error("❌ Thu thập dữ liệu thất bại")
            return 1
        
        # Get collection summary
        summary = collector.get_collection_summary()
        logger.info("📊 KẾT QUẢ THU THẬP:")
        logger.info("   - Tổng records: %d", summary["total_records"])
        logger.info("   - Tỷ lệ thành công: %.1f%%", summary["success_rate"])
        logger.info("   - Thời gian thu thập: %s", summary["collection_duration"])
        
        # Export results
        results = export_results(collector, args.output_dir, logger)
        
        if results["excel_path"]:
            logger.info("✅ Export Excel thành công: %s", results["excel_path"])
        
        if results["json_path"]:
            logger.info("✅ Lưu JSON thành công: %s", results["json_path"])
        
        # Create test results summary
        create_test_results_summary(collector, results, args.output_dir, logger)
        
        logger.info("=" * 80)
        logger.info("🎉 HOÀN THÀNH THU THẬP DỮ LIỆU BHXH")
        logger.info("=" * 80)
        
        return 0
        
    except KeyboardInterrupt:
        logger.info("⏹️  Thu thập dừng lại theo yêu cầu người dùng")
        return 0
        
    except Exception as e:
        logger.error("💥 Lỗi không mong đợi: %s", str(e))
        logger.exception("Chi tiết lỗi:")
        return 1
        
    finally:
        # Cleanup
        try:
            if 'collector' in locals():
                collector.close()
        except:
            pass

def generate_test_queries(province_info, max_records=10):
    """Generate test queries for data collection"""
    # Vietnamese common names for testing
    test_names = [
        "Nguyễn Văn An", "Trần Thị Bình", "Lê Văn Cường", "Phạm Thị Dung",
        "Hoàng Văn Em", "Vũ Thị Phương", "Đỗ Văn Giang", "Ngô Thị Hoa",
        "Bùi Văn Ích", "Dương Thị Kim", "Lý Văn Long", "Phan Thị Mai",
        "Tạ Văn Nam", "Đinh Thị Oanh", "Hồ Văn Phúc", "Trương Thị Quỳnh"
    ]
    
    # Generate birth dates
    import random
    from datetime import datetime, timedelta
    
    queries = []
    
    # Generate queries based on names and birth dates
    for i in range(min(max_records, len(test_names))):
        # Random birth date between 1960-1990
        start_date = datetime(1960, 1, 1)
        end_date = datetime(1990, 12, 31)
        time_between = end_date - start_date
        days_between = time_between.days
        random_days = random.randrange(days_between)
        birth_date = start_date + timedelta(days=random_days)
        
        query = {
            "ho_ten": test_names[i],
            "ngay_sinh": birth_date.strftime("%d/%m/%Y"),
            "description": f"Test query {i+1} for {province_info['name']}"
        }
        queries.append(query)
    
    # Add some BHXH number queries
    for i in range(min(3, max_records - len(queries))):
        bhxh_number = f"{random.randint(1000000000, 9999999999)}"
        query = {
            "so_bhxh": bhxh_number,
            "description": f"BHXH number query {i+1} for {province_info['name']}"
        }
        queries.append(query)
    
    return queries[:max_records]

def export_results(collector, output_dir, logger):
    """Export collection results to various formats"""
    results = {"excel_path": None, "json_path": None}
    
    try:
        # Ensure output directory exists
        os.makedirs(output_dir, exist_ok=True)
        
        # Export to Excel
        logger.info("📊 Đang export dữ liệu ra Excel...")
        excel_path = collector.export_to_excel()
        if excel_path:
            # Move to specified output directory if different
            if output_dir != os.path.dirname(excel_path):
                import shutil
                filename = os.path.basename(excel_path)
                new_excel_path = os.path.join(output_dir, filename)
                shutil.move(excel_path, new_excel_path)
                excel_path = new_excel_path
            results["excel_path"] = excel_path
        
        # Save JSON results
        logger.info("💾 Đang lưu kết quả JSON...")
        json_path = collector.save_results_json()
        if json_path:
            # Move to specified output directory if different
            if output_dir != os.path.dirname(json_path):
                import shutil
                filename = os.path.basename(json_path)
                new_json_path = os.path.join(output_dir, filename)
                shutil.move(json_path, new_json_path)
                json_path = new_json_path
            results["json_path"] = json_path
        
        return results
        
    except Exception as e:
        logger.error("Lỗi export results: %s", str(e))
        return results

def create_test_results_summary(collector, export_results, output_dir, logger):
    """Create test results summary file"""
    try:
        summary_path = os.path.join(output_dir, "test_results.json")
        
        summary_data = {
            "test_info": {
                "test_timestamp": datetime.now().isoformat(),
                "test_type": "VSS BHXH Data Collection Test",
                "version": "1.0.0"
            },
            "collection_stats": collector.collection_stats,
            "collection_summary": collector.get_collection_summary(),
            "export_files": export_results,
            "system_info": {
                "proxy_enabled": collector.authenticator.use_proxy,
                "headless_mode": collector.authenticator.headless,
                "python_version": sys.version,
                "platform": sys.platform
            }
        }
        
        with open(summary_path, 'w', encoding='utf-8') as f:
            json.dump(summary_data, f, ensure_ascii=False, indent=2)
        
        logger.info("📄 Tạo test summary thành công: %s", summary_path)
        
    except Exception as e:
        logger.error("Lỗi tạo test summary: %s", str(e))

if __name__ == "__main__":
    exit(main())
