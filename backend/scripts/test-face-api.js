const { mlFaceService } = require('../dist/api/services/FacialRecognition-faceapi.service');
const fs = require('fs');
const path = require('path');

async function testFaceAPI() {
  console.log('🧪 Testing Face-API.js Service...\n');

  try {
    // Test 1: Check if service is initialized
    console.log('1. Testing service initialization...');
    await mlFaceService.initialize();
    console.log('✅ Service initialized successfully\n');

    // Test 2: Check service stats
    console.log('2. Getting service stats...');
    const stats = mlFaceService.getStats();
    console.log('📊 Service Stats:', stats);
    console.log('');

    // Test 3: Test with a sample image (if available)
    const sampleImagePath = path.join(__dirname, '..', 'public', 'uploads', 'sample-face.jpg');
    
    if (fs.existsSync(sampleImagePath)) {
      console.log('3. Testing with sample image...');
      const imageBuffer = fs.readFileSync(sampleImagePath);
      
      // Test registration
      console.log('   - Testing face registration...');
      const registerResult = await mlFaceService.registerUserFace('test-user-123', imageBuffer);
      console.log('   📝 Registration result:', registerResult);
      
      if (registerResult.success) {
        // Test authentication
        console.log('   - Testing face authentication...');
        const authResult = await mlFaceService.authenticateUser(imageBuffer);
        console.log('   🔐 Authentication result:', authResult);
        
        // Clean up test data
        console.log('   - Cleaning up test data...');
        const deleteResult = await mlFaceService.deleteUserFace('test-user-123');
        console.log('   🗑️ Delete result:', deleteResult);
      }
    } else {
      console.log('3. ⚠️ No sample image found at:', sampleImagePath);
      console.log('   To test with an image, place a face image at the above path');
    }

    console.log('\n✅ Face-API.js service test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test
testFaceAPI();
