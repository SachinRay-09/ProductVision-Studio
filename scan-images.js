/**
 * Scan ComfyUI output folder and update job with found images
 * Usage: node scan-images.js <jobId>
 */

const fs = require('fs');
const path = require('path');

const jobId = process.argv[2];

if (!jobId) {
  console.error('Usage: node scan-images.js <jobId>');
  process.exit(1);
}

// Try to find ComfyUI output folder
const possiblePaths = [
  'D:\\AI\\ComfyUI_windows_portable\\ComfyUI\\output',
  path.join(__dirname, '..', 'ComfyUI', 'output'),
  path.join(__dirname, '..', '..', 'ComfyUI', 'output'),
  'C:\\ComfyUI\\output',
];

let comfyuiOutputDir = null;
for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    comfyuiOutputDir = p;
    break;
  }
}

if (!comfyuiOutputDir) {
  console.error('❌ ComfyUI output folder not found');
  console.log('Tried:');
  possiblePaths.forEach(p => console.log(`  - ${p}`));
  process.exit(1);
}

console.log(`✓ Found ComfyUI output folder: ${comfyuiOutputDir}`);

// Scan for images matching the job ID
const files = fs.readdirSync(comfyuiOutputDir);
const jobImages = files.filter(f => 
  f.includes(jobId) && (f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg'))
);

console.log(`\n✓ Found ${jobImages.length} images for job ${jobId}:`);
jobImages.forEach((img, i) => {
  const stats = fs.statSync(path.join(comfyuiOutputDir, img));
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
  console.log(`  ${i + 1}. ${img} (${sizeMB} MB)`);
});

// Load job from storage
const jobsFile = path.join(__dirname, '.jobs', 'jobs.json');
if (!fs.existsSync(jobsFile)) {
  console.error('\n❌ Jobs file not found:', jobsFile);
  process.exit(1);
}

const jobsData = JSON.parse(fs.readFileSync(jobsFile, 'utf-8'));
const job = jobsData.find(j => j.id === jobId);

if (!job) {
  console.error(`\n❌ Job ${jobId} not found in storage`);
  process.exit(1);
}

console.log(`\n✓ Found job in storage:`);
console.log(`  Status: ${job.status}`);
console.log(`  Progress: ${job.progress}%`);
console.log(`  Images in job: ${job.images.length}`);

// Update job with found images
if (jobImages.length > 0) {
  job.images = jobImages.map((filename, index) => ({
    id: `img_${index}`,
    productName: 'Product',
    cameraAngle: 'unknown',
    lighting: 'unknown',
    imageUrl: `/api/images/${filename}`,
    hdrUrl: `/api/images/${filename}`,
    fiboSchema: {},
  }));
  
  job.status = 'complete';
  job.progress = 100;
  job.currentPhase = `Complete! ${jobImages.length} images recovered`;
  
  // Save updated job
  fs.writeFileSync(jobsFile, JSON.stringify(jobsData, null, 2));
  
  console.log(`\n✅ Updated job with ${jobImages.length} images!`);
  console.log(`\nView results at: http://localhost:3000/results/${jobId}`);
} else {
  console.log('\n⚠️  No images found to update');
}
