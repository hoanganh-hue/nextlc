# VSS Automatic Data Collector

## Giới thiệu

Đây là một script tự động hóa toàn diện được thiết kế để thu thập dữ liệu từ hệ thống VSS. Nó bao gồm các module cho quản lý cấu hình, lặp lại tỉnh, xử lý lỗi, lưu trữ dữ liệu, xác thực dữ liệu, tối ưu hóa hiệu suất và giám sát tiến độ.

## Cấu trúc dự án

```
.  
├── code/
│   ├── vss_auto_collector.py       # Main script
│   ├── config_manager.py           # Quản lý cấu hình
│   ├── province_iterator.py        # Lặp lại tỉnh
│   ├── error_handler.py            # Xử lý lỗi
│   ├── data_storage.py             # Lưu trữ dữ liệu
│   ├── data_validator.py           # Xác thực dữ liệu
│   ├── performance_optimizer.py    # Tối ưu hóa hiệu suất
│   └── progress_monitor.py         # Giám sát tiến độ
├── config/
│   ├── vss_config.yaml             # Cấu hình chính
│   ├── provinces.json              # Dữ liệu tỉnh
│   └── error_config.json           # Cấu hình xử lý lỗi
│   └── validation_config.json      # Cấu hình xác thực dữ liệu
├── data/
│   └── collected/                  # Dữ liệu đã thu thập
│   └── backups/                    # Sao lưu dữ liệu
├── logs/
│   └── vss_collector.log           # Log của ứng dụng
├── reports/
│   └── progress_report_*.json      # Báo cáo tiến độ
└── README.md
```

## Cài đặt

1.  **Clone repository:**
    ```bash
    git clone <repository_url>
    cd vss-data-collector
    ```

2.  **Tạo môi trường ảo và cài đặt dependencies:**
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    ```
    (Lưu ý: Bạn cần tạo file `requirements.txt` với các thư viện cần thiết như `aiohttp`, `PyYAML`, `jsonschema`, `aiosqlite`, `psutil`)

## Sử dụng

1.  **Cấu hình:**
    Chỉnh sửa file `config/vss_config.yaml` để cập nhật các thông tin cấu hình như proxy, API endpoint, cài đặt lưu trữ dữ liệu, v.v.

2.  **Chạy script:**
    ```bash
    python3 code/vss_auto_collector.py
    ```

## Các tham số dòng lệnh (tùy chọn)

Script có thể chấp nhận các tham số dòng lệnh để tùy chỉnh quá trình thu thập dữ liệu:

-   `--strategy <strategy_name>`: Chọn chiến lược thu thập dữ liệu (ví dụ: `priority_first`, `geographic`). Mặc định là `priority_first`.
-   `--provinces <province_codes>`: Lọc dữ liệu theo mã tỉnh (ví dụ: `--provinces 001,031`).
-   `--data_types <types>`: Chỉ định loại dữ liệu cần thu thập (ví dụ: `--data_types provinces,districts`).

Ví dụ:
```bash
python3 code/vss_auto_collector.py --strategy geographic --provinces 001,031 --data_types provinces,districts,hospitals
```

## Giám sát tiến độ

Script sẽ hiển thị tiến độ thu thập dữ liệu theo thời gian thực trên console. Các báo cáo chi tiết hơn sẽ được lưu trong thư mục `reports/`.

## Xử lý lỗi

Script được trang bị cơ chế xử lý lỗi đa tầng với khả năng thử lại thông minh, backoff lũy thừa và xoay vòng proxy để đảm bảo độ bền và khả năng phục hồi.

## Lưu trữ dữ liệu

Dữ liệu đã thu thập sẽ được lưu trữ trong thư mục `data/collected/` theo định dạng JSON, CSV và SQLite, tùy thuộc vào cấu hình. Cơ chế sao lưu tự động cũng được triển khai để bảo vệ dữ liệu.

## Đóng góp

Nếu bạn muốn đóng góp vào dự án này, vui lòng liên hệ với tác giả.


