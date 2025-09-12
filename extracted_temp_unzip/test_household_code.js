const axios = require('axios');
const fs = require('fs');

async function testHouseholdCode() {
    const householdCode = '3199384206';
    
    console.log('🔍 Đang test mã hộ gia đình:', householdCode);
    
    try {
        // Test với endpoint BHXH gốc
        const response = await axios.post('https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-dong-bao-hiem.aspx', {
            '__EVENTTARGET': '',
            '__EVENTARGUMENT': '',
            '__VIEWSTATE': '/wEPDwUKMTY4OTk4MzEzNmQYAQUeX19Db250cm9sc1JlcXVpcmVQb3N0QmFja0tleV9fFgEFF2N0bDAwJE1haW4kYnRuVHJhQ3V1',
            '__VIEWSTATEGENERATOR': '6B3B2F8C',
            '__EVENTVALIDATION': '/wEdAAMO3g7T5CLKS1+HCINPe2EVHA7ICwfp6V/qwMLKw1S8bQwvU+aKdX2eF4Q2ZoU3',
            'ctl00$Main$txtSoThe': householdCode,  // Sử dụng mã hộ thay cho CCCD
            'ctl00$Main$btnTraCuu': 'Tra cứu'
        }, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        // Lưu response để phân tích
        fs.writeFileSync('/workspace/household_response.html', response.data);
        console.log('💾 Response đã được lưu vào household_response.html');

        // Kiểm tra nội dung response
        if (response.data.includes('Không có kết quả cần tìm')) {
            console.log('❌ Không tìm thấy kết quả với mã hộ:', householdCode);
            return { success: false, message: 'Không có kết quả cần tìm' };
        } else if (response.data.includes('Thông tin thẻ BHXH')) {
            console.log('✅ Tìm thấy thông tin BHXH!');
            
            // Tìm các trường thông tin trong response
            const fields = extractFields(response.data);
            console.log('📋 Các trường dữ liệu tìm thấy:', fields);
            
            return { success: true, data: fields };
        } else {
            console.log('🤔 Response không xác định được trạng thái');
            return { success: false, message: 'Response không xác định' };
        }

    } catch (error) {
        console.error('❌ Lỗi khi gửi request:', error.message);
        return { success: false, error: error.message };
    }
}

function extractFields(html) {
    const fields = [];
    
    // Tìm các pattern thông tin phổ biến
    const patterns = [
        /Họ và tên.*?>(.*?)</g,
        /Số thẻ.*?>(.*?)</g,
        /Ngày sinh.*?>(.*?)</g,
        /Giới tính.*?>(.*?)</g,
        /Địa chỉ.*?>(.*?)</g,
        /Nơi làm việc.*?>(.*?)</g,
        /Mã hộ gia đình.*?>(.*?)</g,
        /Quan hệ với chủ hộ.*?>(.*?)</g
    ];
    
    patterns.forEach(pattern => {
        const matches = html.match(pattern);
        if (matches) {
            matches.forEach(match => {
                const cleaned = match.replace(/<[^>]*>/g, '').trim();
                if (cleaned && cleaned.length > 0) {
                    fields.push(cleaned);
                }
            });
        }
    });
    
    return fields;
}

// Chạy test
testHouseholdCode().then(result => {
    console.log('\n📊 KẾT QUẢ CUỐI CÙNG:');
    console.log(JSON.stringify(result, null, 2));
});