const axios = require('axios');
const fs = require('fs');

async function getProvinceAndAgencyData() {
    console.log('🔍 Đang lấy dữ liệu tỉnh thành và cơ quan BHXH...');
    
    try {
        // Lấy trang chính để có session
        console.log('📄 Lấy trang chính...');
        const mainPage = await axios.get('https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-dong-bao-hiem.aspx', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        // Tìm tất cả các option trong dropdown tỉnh thành
        console.log('🏛️ Phân tích dropdown tỉnh thành...');
        const provinces = extractProvinces(mainPage.data);
        console.log('📍 Tìm thấy', provinces.length, 'tỉnh thành');
        
        // Tìm Hải Phòng
        const haiphong = provinces.find(p => 
            p.name.toLowerCase().includes('hải phòng') || 
            p.name.toLowerCase().includes('hai phong')
        );
        
        if (haiphong) {
            console.log('✅ Tìm thấy Hải Phòng:', haiphong);
            
            // Lấy danh sách cơ quan BHXH của Hải Phòng
            console.log('🏢 Lấy danh sách cơ quan BHXH Hải Phòng...');
            const agencies = await getBHXHAgencies(haiphong.value);
            
            console.log('📋 Cơ quan BHXH Hải Phòng:', agencies);
            
            // Lưu kết quả
            const result = {
                province: haiphong,
                agencies: agencies,
                timestamp: new Date().toISOString()
            };
            
            fs.writeFileSync('/workspace/haiphong_data.json', JSON.stringify(result, null, 2));
            console.log('💾 Đã lưu dữ liệu vào haiphong_data.json');
            
            return result;
        } else {
            console.log('❌ Không tìm thấy Hải Phòng trong danh sách');
            
            // In ra tất cả tỉnh thành để debug
            console.log('📋 Danh sách tỉnh thành có sẵn:');
            provinces.forEach(p => console.log(`  - ${p.name} (${p.value})`));
            
            return { provinces };
        }
        
    } catch (error) {
        console.error('❌ Lỗi:', error.message);
        if (error.response) {
            console.error('📄 Status:', error.response.status);
            fs.writeFileSync('/workspace/province_error.html', error.response.data);
        }
        return { error: error.message };
    }
}

function extractProvinces(html) {
    const provinces = [];
    
    // Tìm dropdown tỉnh thành
    const provinceRegex = /<select[^>]*id="?ddlTinhThanh"?[^>]*>(.*?)<\/select>/is;
    const match = html.match(provinceRegex);
    
    if (match) {
        const optionsHtml = match[1];
        
        // Extract các option
        const optionRegex = /<option[^>]*value="([^"]*)"[^>]*>(.*?)<\/option>/g;
        let optionMatch;
        
        while ((optionMatch = optionRegex.exec(optionsHtml)) !== null) {
            const value = optionMatch[1].trim();
            const name = optionMatch[2].replace(/<[^>]*>/g, '').trim();
            
            if (value && name && value !== '' && value !== '0') {
                provinces.push({ value, name });
            }
        }
    }
    
    return provinces;
}

async function getBHXHAgencies(provinceCode) {
    try {
        console.log('🔍 Lấy cơ quan BHXH cho mã tỉnh:', provinceCode);
        
        const response = await axios.post('https://baohiemxahoi.gov.vn/UserControls/Publishing/TraCuuBaoHiem/pTraCuuAction.aspx', 
            `do=search&MaBHXH=${provinceCode}&UrlListDmBHXH=/content/tintuc/Lists/DmBHXH`,
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Referer': 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-dong-bao-hiem.aspx'
                }
            }
        );
        
        console.log('📨 Agency response status:', response.status);
        
        if (response.data && response.data.Title) {
            // Parse HTML response to extract agencies
            const agencies = extractAgencies(response.data.Title);
            return agencies;
        } else {
            return response.data;
        }
        
    } catch (error) {
        console.error('❌ Lỗi lấy cơ quan BHXH:', error.message);
        return { error: error.message };
    }
}

function extractAgencies(html) {
    const agencies = [];
    
    // Extract option tags từ response
    const optionRegex = /<option[^>]*value="([^"]*)"[^>]*>(.*?)<\/option>/g;
    let match;
    
    while ((match = optionRegex.exec(html)) !== null) {
        const value = match[1].trim();
        const name = match[2].replace(/<[^>]*>/g, '').trim();
        
        if (value && name && value !== '' && value !== '0') {
            agencies.push({ value, name });
        }
    }
    
    return agencies;
}

// Chạy script
getProvinceAndAgencyData().then(result => {
    console.log('\n🎯 KẾT QUẢ:');
    if (result.province) {
        console.log('✅ Thành công lấy dữ liệu Hải Phòng!');
        console.log('📍 Tỉnh thành:', result.province.name, '(', result.province.value, ')');
        console.log('🏢 Số cơ quan BHXH:', result.agencies.length);
    } else if (result.provinces) {
        console.log('⚠️ Không tìm thấy Hải Phòng, nhưng đã lấy được danh sách tỉnh thành');
    } else {
        console.log('❌ Có lỗi xảy ra');
    }
});