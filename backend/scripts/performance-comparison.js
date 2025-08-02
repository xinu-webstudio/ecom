const { mlFaceService } = require('../dist/api/services/FacialRecognition-faceapi.service');
const { optimizedFaceService } = require('../dist/api/services/FacialRecognition-optimized.service');
const fs = require('fs');
const path = require('path');

async function performanceComparison() {
  console.log('🚀 Face Recognition Performance Comparison\n');

  try {
    // Initialize both services
    console.log('Initializing services...');
    const initStart = Date.now();
    
    await Promise.all([
      mlFaceService.initialize(),
      optimizedFaceService.initialize()
    ]);
    
    const initTime = Date.now() - initStart;
    console.log(`✅ Both services initialized in ${initTime}ms\n`);

    // Check if sample image exists
    const sampleImagePath = path.join(__dirname, '..', 'public', 'uploads', 'sample-face.jpg');
    
    if (!fs.existsSync(sampleImagePath)) {
      console.log('⚠️ No sample image found. Creating a test with a placeholder...');
      console.log('To run a real test, place a face image at:', sampleImagePath);
      return;
    }

    const imageBuffer = fs.readFileSync(sampleImagePath);
    console.log(`📸 Using sample image (${imageBuffer.length} bytes)\n`);

    // Test Registration Performance
    console.log('🔄 Testing Registration Performance...');
    console.log('=' .repeat(50));

    const testUserId = 'perf-test-user-' + Date.now();

    // Test Original ML Service
    console.log('\n1. Original ML Service:');
    const mlRegStart = Date.now();
    const mlRegResult = await mlFaceService.registerUserFace(testUserId + '-ml', imageBuffer);
    const mlRegTime = Date.now() - mlRegStart;
    console.log(`   Result: ${mlRegResult.success ? '✅' : '❌'} ${mlRegResult.message}`);
    console.log(`   Time: ${mlRegTime}ms`);

    // Test Optimized Service
    console.log('\n2. Optimized Service:');
    const optRegStart = Date.now();
    const optRegResult = await optimizedFaceService.registerUserFace(testUserId + '-opt', imageBuffer);
    const optRegTime = Date.now() - optRegStart;
    console.log(`   Result: ${optRegResult.success ? '✅' : '❌'} ${optRegResult.message}`);
    console.log(`   Time: ${optRegTime}ms`);

    // Registration Performance Summary
    const regSpeedup = ((mlRegTime - optRegTime) / mlRegTime * 100).toFixed(1);
    console.log('\n📊 Registration Performance Summary:');
    console.log(`   Original ML Service: ${mlRegTime}ms`);
    console.log(`   Optimized Service:   ${optRegTime}ms`);
    console.log(`   Performance Gain:    ${regSpeedup}% faster`);

    // Test Authentication Performance
    console.log('\n\n🔐 Testing Authentication Performance...');
    console.log('=' .repeat(50));

    // Test Original ML Service Authentication
    console.log('\n1. Original ML Service:');
    const mlAuthStart = Date.now();
    const mlAuthResult = await mlFaceService.authenticateUser(imageBuffer);
    const mlAuthTime = Date.now() - mlAuthStart;
    console.log(`   Result: ${mlAuthResult.success ? '✅' : '❌'} ${mlAuthResult.message}`);
    if (mlAuthResult.success) {
      console.log(`   User ID: ${mlAuthResult.userId}`);
      console.log(`   Confidence: ${mlAuthResult.confidence}%`);
    }
    console.log(`   Time: ${mlAuthTime}ms`);

    // Test Optimized Service Authentication
    console.log('\n2. Optimized Service:');
    const optAuthStart = Date.now();
    const optAuthResult = await optimizedFaceService.authenticateUser(imageBuffer);
    const optAuthTime = Date.now() - optAuthStart;
    console.log(`   Result: ${optAuthResult.success ? '✅' : '❌'} ${optAuthResult.message}`);
    if (optAuthResult.success) {
      console.log(`   User ID: ${optAuthResult.userId}`);
      console.log(`   Confidence: ${optAuthResult.confidence}%`);
    }
    console.log(`   Time: ${optAuthTime}ms`);

    // Authentication Performance Summary
    const authSpeedup = ((mlAuthTime - optAuthTime) / mlAuthTime * 100).toFixed(1);
    console.log('\n📊 Authentication Performance Summary:');
    console.log(`   Original ML Service: ${mlAuthTime}ms`);
    console.log(`   Optimized Service:   ${optAuthTime}ms`);
    console.log(`   Performance Gain:    ${authSpeedup}% faster`);

    // Multiple Authentication Tests
    console.log('\n\n⚡ Running Multiple Authentication Tests (5 iterations)...');
    console.log('=' .repeat(50));

    const iterations = 5;
    let mlTotalTime = 0;
    let optTotalTime = 0;

    for (let i = 1; i <= iterations; i++) {
      console.log(`\nIteration ${i}:`);
      
      // ML Service
      const mlStart = Date.now();
      await mlFaceService.authenticateUser(imageBuffer);
      const mlTime = Date.now() - mlStart;
      mlTotalTime += mlTime;
      console.log(`   ML Service: ${mlTime}ms`);
      
      // Optimized Service
      const optStart = Date.now();
      await optimizedFaceService.authenticateUser(imageBuffer);
      const optTime = Date.now() - optStart;
      optTotalTime += optTime;
      console.log(`   Optimized: ${optTime}ms`);
    }

    const mlAvgTime = (mlTotalTime / iterations).toFixed(1);
    const optAvgTime = (optTotalTime / iterations).toFixed(1);
    const avgSpeedup = ((mlAvgTime - optAvgTime) / mlAvgTime * 100).toFixed(1);

    console.log('\n📈 Average Performance Over 5 Iterations:');
    console.log(`   Original ML Service: ${mlAvgTime}ms average`);
    console.log(`   Optimized Service:   ${optAvgTime}ms average`);
    console.log(`   Average Performance Gain: ${avgSpeedup}% faster`);

    // Service Statistics
    console.log('\n\n📊 Service Statistics:');
    console.log('=' .repeat(50));
    
    const mlStats = mlFaceService.getStats();
    const optStats = optimizedFaceService.getStats();
    
    console.log('\nOriginal ML Service:');
    console.log(`   Users: ${mlStats.totalUsers}`);
    console.log(`   Descriptors: ${mlStats.totalDescriptors}`);
    console.log(`   Initialized: ${mlStats.isInitialized}`);
    
    console.log('\nOptimized Service:');
    console.log(`   Users: ${optStats.totalUsers}`);
    console.log(`   Descriptors: ${optStats.totalDescriptors}`);
    console.log(`   Initialized: ${optStats.isInitialized}`);

    // Cleanup test data
    console.log('\n🧹 Cleaning up test data...');
    await mlFaceService.deleteUserFace(testUserId + '-ml');
    await optimizedFaceService.deleteUserFace(testUserId + '-opt');

    // Final Summary
    console.log('\n\n🎯 PERFORMANCE SUMMARY:');
    console.log('=' .repeat(50));
    console.log(`✅ Registration: ${regSpeedup}% faster with optimized service`);
    console.log(`✅ Authentication: ${authSpeedup}% faster with optimized service`);
    console.log(`✅ Average Performance: ${avgSpeedup}% faster over multiple tests`);
    console.log('\n💡 Recommendation: Use the optimized service for production workloads');
    
  } catch (error) {
    console.error('❌ Performance test failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the performance comparison
performanceComparison();
