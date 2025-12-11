import { NextResponse } from 'next/server';
import { jobStorage } from '@/lib/storage';
import fs from 'fs';
import path from 'path';

export async function POST() {
  try {
    const COMFYUI_OUTPUT = 'D:\\AI\\ComfyUI_windows_portable\\ComfyUI\\output';
    
    if (!fs.existsSync(COMFYUI_OUTPUT)) {
      return NextResponse.json({
        error: 'ComfyUI output directory not found',
        path: COMFYUI_OUTPUT
      }, { status: 404 });
    }

    const files = fs.readdirSync(COMFYUI_OUTPUT);
    const imageFiles = files.filter(f => 
      f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg')
    );

    console.log(`Found ${imageFiles.length} images in ComfyUI output`);

    const jobs = jobStorage.getAllJobs();
    let updatedJobs = 0;

    for (const job of jobs) {
      // Find images that might belong to this job
      const jobImages = imageFiles.filter(f => {
        const containsJobId = f.includes(job.id) || f.includes(job.id.slice(-8));
        const containsJobPrefix = f.includes('ProductVision') || f.includes('job_');
        return containsJobId || containsJobPrefix;
      });

      if (jobImages.length > 0 && job.images.length === 0) {
        // Update job with found images
        job.images = jobImages.map((filename, index) => ({
          id: `img_${index}`,
          productName: 'Recovered Product',
          cameraAngle: 'custom',
          lighting: 'custom',
          imageUrl: `/api/images/${filename}`,
          hdrUrl: `/api/images/${filename}`,
          fiboSchema: {
            prompt: 'Recovered image',
            camera: { angle: 'custom', lens: '50mm', distance: 1.5 },
            lighting: { key: 0.8, fill: 0.4, rim: 0.6 },
            composition: { background: 'studio', palette: ['#ffffff'] },
            output: { resolution: '1024x1024', hdr: true }
          },
        }));

        job.status = 'complete';
        job.progress = 100;
        job.currentPhase = `Recovered! ${jobImages.length} images found`;

        jobStorage.setJob(job.id, job);
        updatedJobs++;

        console.log(`Updated job ${job.id} with ${jobImages.length} images`);
      }
    }

    return NextResponse.json({
      success: true,
      totalImages: imageFiles.length,
      updatedJobs,
      message: `Recovery complete. Updated ${updatedJobs} jobs with images.`
    });

  } catch (error: any) {
    console.error('Job recovery failed:', error);
    return NextResponse.json({
      error: 'Job recovery failed',
      details: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}