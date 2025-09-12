# HƯỚNG DẪN TÍCH HỢP API NGSP VÀO ỨNG DỤNG HIỆN TẠI

## 🎯 MỤC TIÊU
Mở rộng ứng dụng BHXH hiện tại để thu thập **nhiều dữ liệu hơn**, đặc biệt là:
- ✅ **Mã hộ gia đình** (từ đó có thể tìm thành viên gia đình)
- ✅ **Thông tin chi tiết hơn** (giới tính, địa chỉ khai sinh, số sổ cũ)
- ✅ **Dữ liệu chính xác hơn** (từ API chính thức thay vì scraping)

## 🔧 CÁC BƯỚC THỰC HIỆN

### **BƯỚC 1: Chuẩn bị Bearer Token**

```bash
# Liên hệ cơ quan có thẩm quyền để đăng ký API NGSP
# Hoặc sử dụng token test (nếu có)
echo "YOUR_NGSP_BEARER_TOKEN" > bearer-token.txt
```

### **BƯỚC 2: Cài đặt module mở rộng**

```javascript
// Thêm vào index.js hiện tại
const EnhancedBHXHLookup = require('./enhanced_bhxh_lookup');

// Khởi tạo enhancer
const bearerToken = fs.readFileSync('bearer-token.txt', 'utf-8').trim();
const enhancer = new EnhancedBHXHLookup(bearerToken);
```

### **BƯỚC 3: Tích hợp vào quy trình hiện tại**

```javascript
// Trong hàm xử lý chính (main function), sau khi có kết quả BHXH:

if (bhxhResult && bhxhResult.maBHXH !== "N/A") {
    console.log(`${logPrefixForRow}🚀 Bắt đầu mở rộng dữ liệu...`);
    
    try {
        // Gọi API mở rộng
        const enhancedData = await enhancer.enhanceCurrentResult(
            {
                maBHXH: bhxhResult.maBHXH,
                ngaySinh: bhxhResult.ngaySinh
            },
            {
                cccd: soCCCD,
                hoTen: hoVaTen,
                diaChi: diaChi
            }
        );

        // Bổ sung dữ liệu vào kết quả
        if (enhancedData.enhanced.phase1) {
            soSoBHXHCu = enhancedData.enhanced.phase1.soSoBHXHCu || "N/A";
            gioiTinh = enhancedData.enhanced.phase1.gioiTinh || "N/A";
        }

        if (enhancedData.enhanced.phase2) {
            maHoGiaDinh = enhancedData.enhanced.phase2.maHoGiaDinh || "N/A";
            diaChiDayDu = enhancedData.enhanced.phase2.diaChiDayDu || "N/A";
        }

        console.log(`${logPrefixForRow}✅ Đã mở rộng dữ liệu thành công!`);
        
    } catch (enhanceError) {
        console.warn(`${logPrefixForRow}⚠️ Không thể mở rộng dữ liệu:`, enhanceError.message);
        // Giữ nguyên dữ liệu gốc nếu API mở rộng lỗi
    }
}
```

### **BƯỚC 4: Cập nhật cấu trúc dữ liệu đầu ra**

```javascript
// Trong allOutputData.push(), bổ sung các trường mới:
allOutputData.push({
    'Số ĐIện Thoại': "'" + soDienThoai,
    'Số CCCD': "'" + soCCCD,
    'HỌ VÀ TÊN ': hoVaTen,
    'ĐỊA CHỈ': diaChi,
    'NGÀY THÁNG NĂM SINH': ngaySinhBHXH,
    'MÃ BHXH': "'" + maBHXH,
    
    // === DỮ LIỆU MỞ RỘNG ===
    'SỐ SỔ BHXH CŨ': "'" + (soSoBHXHCu || "N/A"),
    'GIỚI TÍNH': gioiTinh || "N/A",
    'MÃ HỘ GIA ĐÌNH': "'" + (maHoGiaDinh || "N/A"), // 🔥 QUAN TRỌNG!
    'ĐỊA CHỈ ĐẦY ĐỦ': diaChiDayDu || "N/A",
    'TRẠNG THÁI': trangThai || "N/A"
});
```

## 📊 KẾT QUẢ DỰ KIẾN

### **Trước khi mở rộng:**
```
Số CCCD: 031173005014
Họ tên: Đỗ Thị Huyền  
Địa chỉ: thành phố Hải Phòng
Mã BHXH: 3116073353
Ngày sinh: **/**/1973
```

### **Sau khi mở rộng:**
```
Số CCCD: 031173005014
Họ tên: Đỗ Thị Huyền
Địa chỉ: thành phố Hải Phòng
Mã BHXH: 3116073353
Ngày sinh: **/**/1973

=== DỮ LIỆU MỞ RỘNG ===
Số sổ BHXH cũ: BH-1234567890
Giới tính: Nữ  
Mã hộ gia đình: HG-2023-001234  🔥
Địa chỉ đầy đủ: 123 Đường ABC, Phường DEF, Quận GHI, TP Hải Phòng
Mã tỉnh khai sinh: 31
Mã huyện khai sinh: 001
Mã xã khai sinh: 001
Trạng thái: Đang tham gia BHXH
```

## 🏆 PHÂN TÍCH TIỀM NĂNG MỞ RỘNG

### **Với mã hộ gia đình, có thể:**

1. **Tìm kiếm thành viên gia đình khác:**
```javascript
// Sử dụng API getMaSoBhxhTheoTieuChi với thông tin:
// - Cùng mã hộ gia đình  
// - Cùng địa chỉ
// - Các tên khác nhau
```

2. **Thu thập dữ liệu hộ gia đình:**
```javascript
// Tạo một quy trình tìm kiếm mở rộng:
async function findFamilyMembers(maHoGiaDinh, diaChi) {
    // Logic tìm kiếm các thành viên cùng hộ
    // Dựa trên mã hộ và địa chỉ tương tự
}
```

3. **Phân tích mối quan hệ:**
```javascript
// Dựa trên tuổi, giới tính, địa chỉ để suy đoán mối quan hệ:
// - Cha mẹ (tuổi cao hơn)
// - Con cái (tuổi thấp hơn)  
// - Anh chị em (tuổi tương đương)
```

## ⚠️ LƯU Ý QUAN TRỌNG

### **1. Xử lý lỗi:**
```javascript
// Luôn có fallback về phương pháp cũ
if (!bearerToken || !enhancer) {
    console.warn("Không có API token, sử dụng phương pháp cũ");
    // Tiếp tục với quy trình hiện tại
}
```

### **2. Rate limiting:**
```javascript
// Thêm delay giữa các API call
await new Promise(resolve => setTimeout(resolve, 1000)); // 1s delay
```

### **3. Bảo mật:**
```javascript
// Không log Bearer token
// Mã hóa dữ liệu nhạy cảm
// Tuân thủ quy định bảo vệ dữ liệu cá nhân
```

## 🚀 CHẠY THỬ NGHIỆM

```bash
# 1. Backup ứng dụng hiện tại
cp index.js index_backup.js

# 2. Thêm module mở rộng
# (copy enhanced_bhxh_lookup.js vào thư mục)

# 3. Cập nhật index.js theo hướng dẫn

# 4. Test với 1 record
node index.js

# 5. Kiểm tra kết quả trong Excel
```

## 📈 KẾT LUẬN

✅ **Tích hợp thành công** sẽ giúp:
- Thu thập **5-7 trường dữ liệu mới**
- Có **mã hộ gia đình** để tìm thành viên khác
- **Độ chính xác cao hơn** từ API chính thức
- **Ít phụ thuộc CAPTCHA** hơn

⚠️ **Điều kiện tiên quyết:**
- Cần **Bearer Token hợp lệ** từ NGSP
- Tuân thủ **quy định pháp lý** về dữ liệu cá nhân

**Ứng dụng hiện tại đã rất tốt, việc tích hợp API sẽ làm nó trở nên mạnh mẽ hơn nhiều!**
