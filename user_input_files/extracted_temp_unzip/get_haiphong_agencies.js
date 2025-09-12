const axios = require('axios');
const fs = require('fs');

async function getHaiphongBHXHAgencies() {
    console.log('🏢 Lấy danh sách cơ quan BHXH Hải Phòng...');
    
    const haiphongCode = '03100'; // Mã TP Hải Phòng
    
    try {
        const response = await axios.post('https://baohiemxahoi.gov.vn/UserControls/Publishing/TraCuuBaoHiem/pTraCuuAction.aspx', 
            `do=search&MaBHXH=${haiphongCode}&UrlListDmBHXH=/content/tintuc/Lists/DmBHXH`,
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Referer': 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-dong-bao-hiem.aspx'
                }
            }
        );
        
        console.log('✅ Response status:', response.status);
        console.log('📄 Response type:', typeof response.data);
        
        // Save raw response
        fs.writeFileSync('/workspace/haiphong_agencies_raw.json', JSON.stringify(response.data, null, 2));
        
        if (response.data && response.data.Title) {
            console.log('📋 Processing HTML response...');
            
            // Save HTML content
            fs.writeFileSync('/workspace/haiphong_agencies.html', response.data.Title);
            
            // Extract agencies from HTML
            const agencies = extractAgencies(response.data.Title);
            console.log(`🏛️ Tìm thấy ${agencies.length} cơ quan BHXH:`);
            
            agencies.forEach((agency, index) => {
                console.log(`  ${index + 1}. ${agency.name} (${agency.value})`);
            });
            
            // Save processed data
            const result = {
                provinceCode: haiphongCode,
                provinceName: 'TP Hải Phòng',
                agencies: agencies,
                timestamp: new Date().toISOString()
            };
            
            fs.writeFileSync('/workspace/haiphong_final.json', JSON.stringify(result, null, 2));
            console.log('💾 Đã lưu vào haiphong_final.json');
            
            return result;
        } else {
            console.log('📄 Direct data response:', response.data);
            return response.data;
        }
        
    } catch (error) {
        console.error('❌ Lỗi:', error.message);
        if (error.response) {
            console.error('📄 Error status:', error.response.status);
            fs.writeFileSync('/workspace/haiphong_error.html', error.response.data);
        }
        return { error: error.message };
    }
}

function extractAgencies(html) {
    const agencies = [];
    
    console.log('🔍 Analyzing HTML content...');
    console.log('📏 HTML length:', html.length);
    console.log('🔍 First 200 chars:', html.substring(0, 200));
    
    // Multiple patterns to try
    const patterns = [
        /<option[^>]*value="([^"]*)"[^>]*>(.*?)<\/option>/g,
        /<option[^>]+value='([^']*)'[^>]*>(.*?)<\/option>/g,
        /<option[^>]*value=([^>\s]+)[^>]*>(.*?)<\/option>/g
    ];
    
    patterns.forEach((pattern, patternIndex) => {
        console.log(`🔍 Trying pattern ${patternIndex + 1}...`);
        let match;
        let count = 0;
        
        while ((match = pattern.exec(html)) !== null && count < 50) { // Limit to prevent infinite loop
            const value = match[1].trim();
            const name = match[2].replace(/<[^>]*>/g, '').trim().replace(/&[^;]+;/g, ' ').trim();
            
            if (value && name && value !== '' && value !== '0') {
                // Check if already exists
                if (!agencies.some(a => a.value === value)) {
                    agencies.push({ value, name });
                    console.log(`  ✓ Found: ${name} (${value})`);
                }
            }
            count++;
        }
        
        // Reset regex
        pattern.lastIndex = 0;
    });
    
    return agencies;
}

// Run
getHaiphongBHXHAgencies().then(result => {
    console.log('\n🎯 KẾT QUẢ CUỐI CÙNG:');
    if (result.agencies) {
        console.log(`✅ Thành công! Tìm thấy ${result.agencies.length} cơ quan BHXH Hải Phòng`);
    } else {
        console.log('❌ Không lấy được danh sách cơ quan');
    }
});