const axios = require('axios');
const fs = require('fs');

// API Keys và endpoints từ app BHXH
const apiData = {
    googleApiKey: 'AIzaSyB77JtJ_MOdCOEhF9ZYk7p0Jrzq8mozM5g',
    domains: [
        'https://baohiemxahoi.gov.vn/tin-tuc-app/Pages/default.aspx',
        'http://vssapp.teca.vn:8088/',
        'https://bot.vss.gov.vn/',
        'http://222.252.27.89:1111/'
    ],
    endpoints: [
        '/user/avata?id=50a012380e72b6337a72f51a7c9136a9'
    ]
};

async function testBHXHAPIs() {
    console.log('🔍 Testing BHXH API endpoints from app data...');
    console.log('🔑 Google API Key:', apiData.googleApiKey);
    
    const results = [];
    
    // Test 1: Domains accessibility  
    console.log('\n📡 Testing domain accessibility...');
    for (const domain of apiData.domains) {
        console.log(`\n🌐 Testing: ${domain}`);
        
        try {
            const response = await axios.get(domain, {
                timeout: 10000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Android 10; Mobile; rv:91.0) Gecko/91.0 Firefox/91.0',
                    'Accept': 'application/json, text/plain, */*',
                    'Accept-Language': 'vi-VN,vi;q=0.9,en;q=0.8'
                }
            });
            
            console.log(`✅ ${domain} - Status: ${response.status}`);
            console.log(`📄 Content-Type: ${response.headers['content-type']}`);
            console.log(`📏 Content Length: ${response.data?.length || 0} chars`);
            
            results.push({
                domain,
                status: response.status,
                accessible: true,
                contentType: response.headers['content-type'],
                contentLength: response.data?.length || 0,
                sample: typeof response.data === 'string' ? response.data.substring(0, 200) : 'Non-string data'
            });
            
            // Save response nếu là JSON hoặc HTML nhỏ
            if (response.data?.length < 50000) {
                const filename = domain.replace(/[^a-zA-Z0-9]/g, '_') + '_response';
                if (response.headers['content-type']?.includes('json')) {
                    fs.writeFileSync(`/workspace/${filename}.json`, JSON.stringify(response.data, null, 2));
                } else {
                    fs.writeFileSync(`/workspace/${filename}.html`, response.data);
                }
                console.log(`💾 Saved response to ${filename}`);
            }
            
        } catch (error) {
            console.log(`❌ ${domain} - Error: ${error.message}`);
            results.push({
                domain,
                accessible: false,
                error: error.message,
                code: error.code
            });
        }
    }
    
    // Test 2: Specific endpoints
    console.log('\n🎯 Testing specific endpoints...');
    for (const baseUrl of apiData.domains) {
        if (results.find(r => r.domain === baseUrl && r.accessible)) {
            console.log(`\n🔗 Testing endpoints on: ${baseUrl}`);
            
            for (const endpoint of apiData.endpoints) {
                const fullUrl = baseUrl.replace(/\/$/, '') + endpoint;
                console.log(`\n📍 Testing: ${fullUrl}`);
                
                try {
                    const response = await axios.get(fullUrl, {
                        timeout: 10000,
                        headers: {
                            'User-Agent': 'BHXH-App/1.0 (Android)',
                            'Accept': 'application/json',
                            'X-API-Key': apiData.googleApiKey
                        }
                    });
                    
                    console.log(`✅ Status: ${response.status}`);
                    console.log(`📄 Response:`, typeof response.data === 'object' ? JSON.stringify(response.data, null, 2) : response.data.substring(0, 300));
                    
                    // Save endpoint response
                    const filename = `endpoint_${baseUrl.replace(/[^a-zA-Z0-9]/g, '_')}_${endpoint.replace(/[^a-zA-Z0-9]/g, '_')}`;
                    fs.writeFileSync(`/workspace/${filename}.json`, JSON.stringify({
                        url: fullUrl,
                        status: response.status,
                        headers: response.headers,
                        data: response.data
                    }, null, 2));
                    
                } catch (error) {
                    console.log(`❌ Error: ${error.message}`);
                    if (error.response) {
                        console.log(`📄 Error Response: ${error.response.status} - ${error.response.data?.substring(0, 200)}`);
                    }
                }
            }
        }
    }
    
    // Test 3: Google API với key tìm được
    console.log('\n🗺️ Testing Google API with found key...');
    try {
        const googleTestUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=Hanoi,Vietnam&key=${apiData.googleApiKey}`;
        const googleResponse = await axios.get(googleTestUrl);
        
        console.log('✅ Google API key is valid!');
        console.log('📍 Google API Response:', JSON.stringify(googleResponse.data, null, 2));
        
        fs.writeFileSync('/workspace/google_api_test.json', JSON.stringify(googleResponse.data, null, 2));
        
    } catch (error) {
        console.log('❌ Google API key test failed:', error.message);
    }
    
    // Test 4: Thử các endpoint common khác
    console.log('\n🔍 Testing common API endpoints...');
    const commonEndpoints = [
        '/api/user/profile',
        '/api/bhxh/lookup', 
        '/api/data/provinces',
        '/api/auth/login',
        '/api/news',
        '/api/services',
        '/user/profile',
        '/lookup/bhxh',
        '/data/lookup'
    ];
    
    for (const baseUrl of ['http://vssapp.teca.vn:8088', 'https://bot.vss.gov.vn', 'http://222.252.27.89:1111']) {
        const baseResult = results.find(r => r.domain.startsWith(baseUrl));
        if (baseResult && baseResult.accessible) {
            console.log(`\n🔍 Testing common endpoints on: ${baseUrl}`);
            
            for (const endpoint of commonEndpoints.slice(0, 3)) { // Test first 3 to save time
                try {
                    const testUrl = baseUrl + endpoint;
                    console.log(`  📍 ${testUrl}`);
                    
                    const response = await axios.get(testUrl, {
                        timeout: 5000,
                        headers: {
                            'User-Agent': 'BHXH-App/1.0',
                            'Accept': 'application/json'
                        }
                    });
                    
                    console.log(`  ✅ ${endpoint} - ${response.status}`);
                    
                } catch (error) {
                    console.log(`  ❌ ${endpoint} - ${error.message}`);
                }
            }
        }
    }
    
    // Summary
    console.log('\n📊 SUMMARY RESULTS:');
    results.forEach(result => {
        if (result.accessible) {
            console.log(`✅ ${result.domain} - Status: ${result.status} - Length: ${result.contentLength}`);
        } else {
            console.log(`❌ ${result.domain} - Error: ${result.error}`);
        }
    });
    
    // Save final results
    fs.writeFileSync('/workspace/bhxh_api_test_results.json', JSON.stringify({
        timestamp: new Date().toISOString(),
        apiKey: apiData.googleApiKey,
        domains: apiData.domains,
        endpoints: apiData.endpoints,
        results: results
    }, null, 2));
    
    console.log('\n💾 All results saved to bhxh_api_test_results.json');
    
    return results;
}

// Run the test
testBHXHAPIs().then(results => {
    console.log('\n🎯 Test completed! Check the generated files for detailed results.');
}).catch(error => {
    console.error('❌ Test failed:', error.message);
});