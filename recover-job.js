/**
 * Recover job from existing ComfyUI images
 * Usage: node recover-job.js
 */

const fs = require('fs');
const path = require('path');

const jobId = 'job_1765269043949_ebuxjknmh';
const comfyuiOutputDir = 'D:\\AI\\ComfyUI_windows_portable\\ComfyUI\\output';

console.log('🔍 Scanning for ProductVision images...');

// Find all ProductVision images
const files = fs.readdirSync(comfyuiOutputDir);
const productVisionImages = files.filter(f => 
  f.startsWith('ProductVision_FIBO_') && f.endsWith('.png')
).sort();

console.log(`✓ Found ${productVisionImages.length} images`);

// Create job object
const job = {
  id: jobId,
  status: 'complete',
  progress: 100,
  currentPhase: `Complete! ${productVisionImages.length} images recovered`,
  eta: 0,
  images: productVisionImages.map((filename, index) => ({
    id: `img_${index}`,
    productName: index < 12 ? 'Premium Leather Watch' : index < 24 ? 'Organic Green Tea' : 'Designer Sunglasses',
    cameraAngle: ['front', 'three-quarter', 'side', 'top-down'][index % 4],
    lighting: ['soft-studio', 'dramatic-key', 'natural-window'][Math.floor((index % 12) / 4)],
    imageUrl: `/api/images/${filename}`,
    hdrUrl: `/api/images/${filename}`,
    fiboSchema: {
      prompt: 'Product photography',
      camera: { angle: 'front', lens: '50mm', distance: 1.5 },
      lighting: { key: 100, fill: 50, rim: 30 },
      composition: { background: 'white', palette: ['#FFFFFF'] },
      output: { resolution: '1024x1024', hdr: true }
    }
  }))
};

// Create .jobs directory if it doesn't exist
const jobsDir = path.join(__dirname, '.jobs');
if (!fs.existsSync(jobsDir)) {
  fs.mkdirSync(jobsDir, { recursive: true });
  console.log('✓ Created .jobs directory');
}

// Save job
const jobsFile = path.join(jobsDir, 'jobs.json');
const jobs = [job];
fs.writeFileSync(jobsFile, JSON.stringify(jobs, null, 2));

console.log(`\n✅ Job recovered successfully!`);
console.log(`   Job ID: ${jobId}`);
console.log(`   Images: ${productVisionImages.length}`);
console.log(`   Status: ${job.status}`);
console.log(`\n🌐 View results at: http://localhost:3000/results/${jobId}`);
console.log(`\n📝 Job saved to: ${jobsFile}`);
