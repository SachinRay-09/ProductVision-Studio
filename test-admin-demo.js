// Quick test script for admin demo functionality
const axios = require('axios');

async function testAdminDemo() {
  try {
    console.log('🧪 Testing Admin Demo API...');
    
    // Test health check first
    const healthResponse = await axios.get('http://localhost:3000/api/health');
    console.log('✅ Health check:', healthResponse.data);
    
    // Test admin demo generation
    const demoResponse = await axios.post('http://localhost:3000/api/admin/demo');
    console.log('✅ Admin demo started:', demoResponse.data);
    
    const { jobId } = demoResponse.data;
    
    // Poll job status a few times
    for (let i = 0; i < 3; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const jobResponse = await axios.get(`http://localhost:3000/api/jobs/${jobId}`);
      console.log(`📊 Job status (${i + 1}/3):`, {
        status: jobResponse.data.status,
        progress: jobResponse.data.progress,
        phase: jobResponse.data.currentPhase,
        images: jobResponse.data.images.length
      });
    }
    
    console.log('✅ Admin demo test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Only run if called directly
if (require.main === module) {
  testAdminDemo();
}

module.exports = { testAdminDemo };