// Test script to verify admin demo progress tracking
const axios = require('axios');

async function testAdminProgress() {
  try {
    console.log('🧪 Testing Admin Demo Progress Tracking...');
    
    // Start admin demo
    const demoResponse = await axios.post('http://localhost:3000/api/admin/demo');
    console.log('✅ Admin demo started:', demoResponse.data);
    
    const { jobId } = demoResponse.data;
    
    // Poll job status every 3 seconds for 2 minutes
    const maxPolls = 40; // 2 minutes
    let pollCount = 0;
    
    while (pollCount < maxPolls) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      try {
        const jobResponse = await axios.get(`http://localhost:3000/api/jobs/${jobId}`);
        const job = jobResponse.data;
        
        console.log(`📊 Poll ${pollCount + 1}/${maxPolls}:`, {
          status: job.status,
          progress: job.progress + '%',
          phase: job.currentPhase,
          images: job.images.length + '/3',
          mode: job.mode
        });
        
        // Check if complete or error
        if (job.status === 'complete') {
          console.log('✅ Admin demo completed successfully!');
          console.log('📸 Final images:', job.images.map(img => ({
            product: img.productName,
            url: img.imageUrl
          })));
          break;
        } else if (job.status === 'error') {
          console.log('❌ Admin demo failed:', job.currentPhase);
          break;
        }
        
        pollCount++;
      } catch (error) {
        console.error('❌ Failed to poll job status:', error.response?.data || error.message);
        break;
      }
    }
    
    if (pollCount >= maxPolls) {
      console.log('⏰ Test timed out after 2 minutes');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Only run if called directly
if (require.main === module) {
  testAdminProgress();
}

module.exports = { testAdminProgress };