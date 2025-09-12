const axios = require('axios');
const fs = require('fs');

async function completeBHXHLookup() {
    console.log('🚀 Bắt đầu test tra cứu BHXH với dữ liệu đầy đủ...');
    
    // Dữ liệu từ user và previous lookup
    const formData = {
        province: 'Hải Phòng',
        agency: 'Hải Phòng', 
        cccd: '030274005349', // Từ lookup trước đây
        bhxhNumber: '3116073353', // Từ kết quả trước đây
        fullName: 'TRAN THI THU THUY', // Từ kết quả trước đây
        phone: '0982013649', // User cung cấp
        hasAccent: 'CoDau' // Có dấu
    };
    
    console.log('📋 Dữ liệu sử dụng:', formData);
    
    try {
        // Step 1: Lấy trang form để extract các hidden fields cần thiết
        console.log('🔍 Step 1: Lấy form page...');
        const initialResponse = await axios.get('https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-dong-bao-hiem.aspx', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        console.log('✅ Lấy form thành công');
        
        // Extract hidden fields from form
        const hiddenFields = extractHiddenFields(initialResponse.data);
        console.log('🔧 Hidden fields extracted:', Object.keys(hiddenFields).length, 'fields');
        
        // Step 2: Attempt to get province/agency codes
        console.log('🏛️ Step 2: Lấy mã tỉnh thành và cơ quan...');
        
        // Thử gọi API để lấy danh sách tỉnh thành
        const provinceData = await getProvinceData();
        console.log('📍 Province data:', provinceData ? 'Success' : 'Failed');
        
        // Step 3: Submit form với OTP request
        console.log('📤 Step 3: Gửi request OTP...');
        
        const otpRequestData = {
            ...hiddenFields,
            'ctl00$Main$ddlTinhThanh': '31', // Mã Hải Phòng (thử nghiệm)
            'ctl00$Main$ddlCoQuan': '3101', // Mã BHXH Hải Phòng (thử nghiệm)
            'ctl00$Main$txtCMTND': formData.cccd,
            'ctl00$Main$txtHoTen': formData.fullName,
            'ctl00$Main$txtSoSo': formData.bhxhNumber,
            'ctl00$Main$sdt': formData.phone,
            'optradio': formData.hasAccent,
            'ctl00$Main$tokenRecaptch': '', // Sẽ cần xử lý reCAPTCHA
        };
        
        // Gọi API OTP
        const otpResponse = await axios.post('/UserControls/Publishing/TraCuuBaoHiem/pActionOTP.aspx', otpRequestData, {
            baseURL: 'https://baohiemxahoi.gov.vn',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-dong-bao-hiem.aspx'
            }
        });
        
        console.log('📨 OTP Response status:', otpResponse.status);
        
        // Save OTP response for analysis
        fs.writeFileSync('/workspace/otp_response.json', JSON.stringify(otpResponse.data, null, 2));
        console.log('💾 OTP response saved to otp_response.json');
        
        return {
            success: true,
            message: 'Test hoàn tất - cần kiểm tra response',
            data: otpResponse.data
        };
        
    } catch (error) {
        console.error('❌ Lỗi trong quá trình test:', error.message);
        
        if (error.response) {
            console.error('📄 Response status:', error.response.status);
            console.error('📄 Response data:', error.response.data?.substring(0, 500) + '...');
            
            // Save error response for analysis  
            fs.writeFileSync('/workspace/error_response.html', error.response.data);
            console.log('💾 Error response saved to error_response.html');
        }
        
        return {
            success: false,
            error: error.message,
            details: error.response?.status
        };
    }
}

function extractHiddenFields(html) {
    const hiddenFields = {};
    
    // Extract common ASP.NET hidden fields
    const patterns = [
        /__VIEWSTATE.*?value="([^"]*?)"/g,
        /__VIEWSTATEGENERATOR.*?value="([^"]*?)"/g, 
        /__EVENTVALIDATION.*?value="([^"]*?)"/g,
        /__EVENTTARGET.*?value="([^"]*?)"/g,
        /__EVENTARGUMENT.*?value="([^"]*?)"/g,
        /__REQUESTDIGEST.*?value="([^"]*?)"/g
    ];
    
    const fieldNames = [
        '__VIEWSTATE',
        '__VIEWSTATEGENERATOR', 
        '__EVENTVALIDATION',
        '__EVENTTARGET',
        '__EVENTARGUMENT',
        '__REQUESTDIGEST'
    ];
    
    patterns.forEach((pattern, index) => {
        const matches = [...html.matchAll(pattern)];
        if (matches.length > 0) {
            hiddenFields[fieldNames[index]] = matches[0][1];
        }
    });
    
    return hiddenFields;
}

async function getProvinceData() {
    try {
        // Thử lấy dữ liệu tỉnh thành từ API
        const response = await axios.post('https://baohiemxahoi.gov.vn/UserControls/Publishing/TraCuuBaoHiem/pTraCuuAction.aspx', {
            'do': 'search',
            'MaBHXH': '',
            'UrlListDmBHXH': '/content/tintuc/Lists/DmBHXH'
        }, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        
        return response.data;
    } catch (error) {
        console.log('⚠️ Không thể lấy dữ liệu tỉnh thành:', error.message);
        return null;
    }
}

// Chạy test
completeBHXHLookup().then(result => {
    console.log('\n🎯 KẾT QUẢ CUỐI CÙNG:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.success) {
        console.log('\n✅ Test thành công! Hãy kiểm tra các file response được tạo.');
    } else {
        console.log('\n❌ Test thất bại. Có thể do:');
        console.log('- Cần xác thực reCAPTCHA');
        console.log('- Mã tỉnh thành/cơ quan không đúng');
        console.log('- Hệ thống yêu cầu session hợp lệ');
    }
});