const axios = require('axios');
const fs = require('fs');

async function discoverBHXHMobileAPI() {
    console.log('🔍 Tìm kiếm API endpoints thực sự cho mobile app BHXH...');
    
    // Thử các path API phổ biến cho mobile app
    const mobileApiPaths = [
        '/api',
        '/api/v1',
        '/api/v2', 
        '/mobile',
        '/mobile/api',
        '/app',
        '/app/api',
        '/services',
        '/webservice',
        '/ws',
        '/rest',
        '/json'
    ];
    
    // Các endpoint cụ thể có thể có
    const specificEndpoints = [
        '/api/auth/login',
        '/api/user/profile', 
        '/api/bhxh/lookup',
        '/api/bhxh/search',
        '/api/data/province',
        '/api/data/agency',
        '/api/lookup/cccd',
        '/api/lookup/bhxh', 
        '/api/services/list',
        '/api/news/list',
        '/mobile/login',
        '/mobile/lookup',
        '/mobile/services',
        '/app/auth',
        '/app/data',
        '/app/lookup',
        '/webservice/lookup.asmx',
        '/webservice/auth.asmx',
        '/services/lookup',
        '/services/auth',
        '/rest/lookup',
        '/rest/auth'
    ];
    
    // Base URLs để test
    const baseUrls = [
        'https://baohiemxahoi.gov.vn',
        'http://vssapp.teca.vn:8088', 
        'https://bot.vss.gov.vn',
        'http://222.252.27.89:1111'
    ];
    
    const results = [];
    
    for (const baseUrl of baseUrls) {
        console.log(`\n🌐 Scanning ${baseUrl}...`);
        
        // Test root API paths
        for (const apiPath of mobileApiPaths) {
            const testUrl = baseUrl + apiPath;
            
            try {
                console.log(`  📡 ${testUrl}`);
                const response = await axios.get(testUrl, {
                    timeout: 5000,
                    headers: {
                        'User-Agent': 'BHXH-Mobile-App/1.0',
                        'Accept': 'application/json',
                        'Accept-Language': 'vi-VN'
                    }
                });
                
                console.log(`  ✅ ${apiPath} - ${response.status} - ${response.headers['content-type']}`);
                
                results.push({
                    url: testUrl,
                    status: response.status,
                    contentType: response.headers['content-type'],
                    success: true,
                    responseSize: response.data?.length || 0
                });
                
                // Nếu response là JSON, save it
                if (response.headers['content-type']?.includes('json')) {
                    const filename = `api_discovery_${baseUrl.replace(/[^a-zA-Z0-9]/g, '_')}_${apiPath.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
                    fs.writeFileSync(`/workspace/${filename}`, JSON.stringify(response.data, null, 2));
                    console.log(`  💾 Saved JSON response: ${filename}`);
                }
                
            } catch (error) {
                if (error.response) {
                    console.log(`  ⚠️ ${apiPath} - ${error.response.status} ${error.response.statusText}`);
                    results.push({
                        url: testUrl,
                        status: error.response.status,
                        success: false,
                        error: error.response.statusText
                    });
                } else {
                    console.log(`  ❌ ${apiPath} - ${error.message}`);
                }
            }
        }
        
        // Test specific endpoints nếu base URL accessible
        console.log(`\n🎯 Testing specific endpoints on ${baseUrl}...`);
        
        for (const endpoint of specificEndpoints.slice(0, 5)) { // Test top 5 để tiết kiệm thời gian
            const testUrl = baseUrl + endpoint;
            
            try {
                console.log(`  📍 ${endpoint}`);
                const response = await axios.get(testUrl, {
                    timeout: 3000,
                    headers: {
                        'User-Agent': 'BHXH-Mobile-App/1.0',
                        'Accept': 'application/json'
                    }
                });
                
                console.log(`  ✅ ${endpoint} - ${response.status}`);
                
                if (response.headers['content-type']?.includes('json')) {
                    console.log(`  📄 JSON Response sample:`, JSON.stringify(response.data, null, 2).substring(0, 200));
                }
                
            } catch (error) {
                if (error.response?.status === 401) {
                    console.log(`  🔐 ${endpoint} - Authentication required (401)`);
                } else if (error.response?.status === 403) {
                    console.log(`  🚫 ${endpoint} - Forbidden (403)`);
                } else if (error.response?.status === 404) {
                    console.log(`  ❌ ${endpoint} - Not found (404)`);
                } else {
                    console.log(`  ❌ ${endpoint} - ${error.message}`);
                }
            }
        }
    }
    
    // Test với subdomain có thể có
    console.log('\n🔍 Testing potential subdomains...');
    const subdomains = [
        'api.baohiemxahoi.gov.vn',
        'mobile.baohiemxahoi.gov.vn',
        'app.baohiemxahoi.gov.vn',
        'services.baohiemxahoi.gov.vn',
        'ws.baohiemxahoi.gov.vn'
    ];
    
    for (const subdomain of subdomains) {
        try {
            console.log(`  🌐 ${subdomain}`);
            const response = await axios.get(`https://${subdomain}`, {
                timeout: 5000,
                headers: {
                    'User-Agent': 'BHXH-Mobile-App/1.0'
                }
            });
            
            console.log(`  ✅ ${subdomain} exists! - ${response.status}`);
            
        } catch (error) {
            console.log(`  ❌ ${subdomain} - ${error.message}`);
        }
    }
    
    // Thử test với các headers khác nhau
    console.log('\n🔑 Testing with different authentication headers...');
    const testUrl = 'https://baohiemxahoi.gov.vn/api';
    
    const authTests = [
        { 'Authorization': 'Bearer test' },
        { 'X-API-Key': 'AIzaSyB77JtJ_MOdCOEhF9ZYk7p0Jrzq8mozM5g' },
        { 'X-App-Key': 'bhxh-mobile' },
        { 'X-Client-ID': 'BHXH-APP' }
    ];
    
    for (const headers of authTests) {
        try {
            console.log(`  🔑 Testing with:`, headers);
            const response = await axios.get(testUrl, {
                timeout: 3000,
                headers: {
                    'User-Agent': 'BHXH-Mobile-App/1.0',
                    ...headers
                }
            });
            
            console.log(`  ✅ Success with auth header!`);
            
        } catch (error) {
            console.log(`  ❌ Failed:`, error.response?.status || error.message);
        }
    }
    
    // Save final results
    fs.writeFileSync('/workspace/api_discovery_results.json', JSON.stringify({
        timestamp: new Date().toISOString(),
        results,
        summary: {
            totalTests: results.length,
            successful: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length
        }
    }, null, 2));
    
    console.log('\n📊 Discovery completed! Results saved to api_discovery_results.json');
    return results;
}

// Run discovery
discoverBHXHMobileAPI().then(results => {
    const successful = results.filter(r => r.success);
    
    console.log('\n🎯 DISCOVERY SUMMARY:');
    console.log(`✅ Successful endpoints: ${successful.length}`);
    console.log(`❌ Failed endpoints: ${results.length - successful.length}`);
    
    if (successful.length > 0) {
        console.log('\n📍 Working endpoints found:');
        successful.forEach(r => {
            console.log(`  ✅ ${r.url} - ${r.status} - ${r.contentType}`);
        });
    }
}).catch(error => {
    console.error('❌ Discovery failed:', error.message);
});