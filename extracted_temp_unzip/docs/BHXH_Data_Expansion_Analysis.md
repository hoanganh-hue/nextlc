# PHÂN TÍCH KHẢ NĂNG MỞ RỘNG THU THẬP DỮ LIỆU BHXH

## 📋 TÓM TẮT HIỆN TRẠNG

**Ứng dụng hiện tại:**
- Input: CCCD, Họ tên, Địa chỉ
- Output: Mã BHXH, Ngày sinh
- Sử dụng: Website baohiemxahoi.gov.vn + 2captcha

## 🔍 PHÂN TÍCH CÁC API CHÍNH THỨC TỪ NGSP

Từ tài liệu API NGSP, tôi đã phát hiện **3 API quan trọng** có thể mở rộng khả năng thu thập:

### 1. **API getTraCuuTtHgdByMaSoBhxh** - Thu thập thông tin hộ gia đình
```
URL: https://api.quangbinh.gov.vn/apiBHXH/getTraCuuTtHgdByMaSoBhxh
Input: Mã số BHXH (đã có từ ứng dụng hiện tại)
```

**Dữ liệu có thể thu thập:**
- ✅ **Họ tên**
- ✅ **Số sổ BHXH cũ**  
- ✅ **Ngày sinh chi tiết** (định dạng đầy đủ)
- ✅ **Giới tính** (1: Nam, 2: Nữ, 3: Khác)
- ✅ **Mã tỉnh khai sinh**
- ✅ **Mã huyện khai sinh**
- ✅ **Mã xã khai sinh**
- ✅ **Trạng thái**

### 2. **API getMaSoBhxhTheoTieuChi** - Tìm kiếm BHXH theo tiêu chí
```
URL: https://api.quangbinh.gov.vn/apiBHXH/getMaSoBhxhTheoTieuChi
Input: Họ tên, ngày sinh, giới tính, mã tỉnh/huyện/xã
```

**Ưu điểm:**
- Có thể tìm BHXH mà không cần CCCD
- Hỗ trợ tìm kiếm theo địa chỉ khai sinh HOẶC hộ khẩu

### 3. **API getTraCuuThongTinHgd** - Thu thập thông tin hộ gia đình đầy đủ
```
URL: https://api.quangbinh.gov.vn/apiBHXH/getTraCuuThongTinHgd
Input: Mã tỉnh, họ tên, ngày sinh, số sổ/mã thẻ BHXH
```

**Dữ liệu có thể thu thập:**
- ✅ **Mã số BHXH**
- ✅ **Họ tên**
- ✅ **Ngày sinh**
- ✅ **Giới tính**
- ✅ **Mã hộ gia đình** 🔥 (QUAN TRỌNG!)
- ✅ **Địa chỉ đầy đủ**
- ✅ **Trạng thái**

## 🎯 KHẢ NĂNG MỞ RỘNG

### ✅ **CÓ THỂ THỰC HIỆN:**

1. **Thu thập số điện thoại**: ❌ Không có trong API chính thức
2. **Thu thập mã hộ gia đình**: ✅ **CÓ** (từ API getTraCuuThongTinHgd)
3. **Thu thập thành viên gia đình**: ⚠️ **CÓ TIỀM NĂNG** (thông qua mã hộ)

### 🔧 **CHIẾN LƯỢC MỞ RỘNG ĐỀ XUẤT:**

#### **Phase 1: Tích hợp API chính thức**
```javascript
// Quy trình mở rộng:
// Bước 1: Lấy mã BHXH (như hiện tại)
// Bước 2: Gọi API getTraCuuTtHgdByMaSoBhxh
// Bước 3: Gọi API getTraCuuThongTinHgd  
// Bước 4: Lưu "mã hộ gia đình"
```

**Dữ liệu thu thập được:**
- Thông tin cá nhân đầy đủ hơn (giới tính, địa chỉ khai sinh)
- **Mã hộ gia đình** - chìa khóa quan trọng
- Địa chỉ hiện tại

#### **Phase 2: Khám phá thành viên gia đình**
Với **mã hộ gia đình**, có thể:
- Tìm kiếm ngược các thành viên cùng mã hộ
- Sử dụng API getMaSoBhxhTheoTieuChi với các tham số mở rộng

## ⚠️ **LƯU Ý QUAN TRỌNG:**

### **1. Xác thực API:**
- Cần **Bearer Token** từ hệ thống NGSP
- Phải đăng ký qua cơ quan chính thức

### **2. Hạn chế pháp lý:**
- API NGSP chỉ dành cho cơ quan nhà nước
- Cần tuân thủ quy định về bảo vệ dữ liệu cá nhân

### **3. Thay thế website scraping:**
- API chính thức ổn định hơn
- Không cần giải CAPTCHA
- Dữ liệu chính xác hơn

## 🚀 **KHUYẾN NGHỊ THỰC HIỆN:**

### **Ngay lập tức:**
1. **Duy trì ứng dụng hiện tại** (đã hoạt động tốt)
2. **Nghiên cứu quy trình đăng ký** NGSP API

### **Trung hạn:**
1. **Kết hợp cả 2 phương pháp**: Website scraping + API chính thức
2. **Cải thiện độ chính xác** dữ liệu thu thập
3. **Mở rộng thông tin** thu thập được

### **Dài hạn:**
1. **Chuyển hoàn toàn sang API chính thức** (nếu có quyền truy cập)
2. **Phát triển tính năng gia đình** dựa trên mã hộ

## 📊 **KẾT LUẬN:**

✅ **Có thể mở rộng** thu thập dữ liệu đáng kể  
✅ **Mã hộ gia đình** là chìa khóa quan trọng  
✅ **API chính thức** ổn định hơn website scraping  
❌ **Số điện thoại** không có trong API chính thức  
⚠️ **Cần quyền truy cập** API NGSP hợp pháp  

**Ứng dụng hiện tại đã rất hiệu quả, có thể bổ sung thêm các API chính thức để thu thập dữ liệu phong phú hơn.**
