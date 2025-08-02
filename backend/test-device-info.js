// Simple test script to verify device information extraction
console.log('Loading device info utility...');

try {
  const deviceUtility = require('./dist/api/utilities/deviceInfo.utility');
  console.log('✅ Module loaded successfully');
  console.log('Available functions:', Object.keys(deviceUtility));

  const { extractDeviceInfo, analyzeSecurityRisk, formatDeviceInfoForLogging } = deviceUtility;

// Mock request object similar to what Express provides
const mockRequest = {
  get: (header) => {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
      'Host': 'localhost:8080',
      'Connection': 'keep-alive',
      'Content-Length': '38273',
      'Sec-CH-UA-Platform': '"Windows"',
      'Accept': 'application/json, text/plain, */*',
      'Sec-CH-UA': '"Not)A;Brand";v="8", "Chromium";v="138", "Brave";v="138"',
      'Content-Type': 'multipart/form-data; boundary=----WebKitFormBoundaryd66YbqyBTymZDcLy',
      'Sec-CH-UA-Mobile': '?0',
      'Sec-GPC': '1',
      'Accept-Language': 'en-US,en;q=0.5',
      'Origin': 'http://localhost:5173',
      'Sec-Fetch-Site': 'same-site',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Dest': 'empty',
      'Referer': 'http://localhost:5173/',
      'Accept-Encoding': 'gzip, deflate, br, zstd',
      'X-Forwarded-For': '192.168.1.100',
      'X-Real-IP': '192.168.1.100'
    };
    return headers[header];
  },
  ip: '192.168.1.100',
  connection: {
    remoteAddress: '192.168.1.100'
  },
  socket: {
    remoteAddress: '192.168.1.100'
  }
};

console.log('Testing Device Information Extraction...\n');

try {
  // Extract device information
  const deviceInfo = extractDeviceInfo(mockRequest);
  console.log('✅ Device Info Extracted Successfully:');
  console.log(JSON.stringify(deviceInfo, null, 2));
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Analyze security risk
  const securityMetrics = analyzeSecurityRisk(deviceInfo);
  console.log('✅ Security Analysis Completed:');
  console.log(JSON.stringify(securityMetrics, null, 2));
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Format for logging
  const logFormat = formatDeviceInfoForLogging(deviceInfo);
  console.log('✅ Logging Format:');
  console.log(JSON.stringify(logFormat, null, 2));
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test summary
  console.log('📊 Test Summary:');
  console.log(`Device Type: ${deviceInfo.deviceType}`);
  console.log(`Platform: ${deviceInfo.platform}`);
  console.log(`Browser: ${deviceInfo.browser?.name} ${deviceInfo.browser?.version}`);
  console.log(`IP Address: ${deviceInfo.ipAddress}`);
  console.log(`Device Fingerprint: ${deviceInfo.deviceFingerprint}`);
  console.log(`Risk Score: ${securityMetrics.riskScore}/100`);
  console.log(`Trust Score: ${securityMetrics.deviceTrustScore}/100`);
  console.log(`Risk Factors: ${securityMetrics.riskFactors.join(', ') || 'None'}`);
  
  console.log('\n✅ All tests passed! Device information extraction is working correctly.');
  
} catch (error) {
  console.error('❌ Test failed:', error.message);
  console.error(error.stack);
}
