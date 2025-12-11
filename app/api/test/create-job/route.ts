import { NextResponse } from 'next/server';
import { jobStorage } from '@/lib/storage';
import { Job } from '@/lib/types';

export async function POST() {
  try {
    const testJob: Job = {
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: 'complete',
      progress: 100,
      images: [
        {
          id: 'test_img_1',
          productName: 'Test Product',
          cameraAngle: 'front',
          lighting: 'studio',
          imageUrl: 'https://placehold.co/1024x1024/purple/white?text=Test+Image',
          hdrUrl: 'https://placehold.co/1024x1024/purple/white?text=Test+Image',
          fiboSchema: {
            prompt: 'Test product photography',
            camera: { angle: 'front', lens: '50mm', distance: 1.5 },
            lighting: { key: 0.8, fill: 0.4, rim: 0.6 },
            composition: { background: 'white', palette: ['#ffffff'] },
            output: { resolution: '1024x1024', hdr: true }
          }
        }
      ],
      currentPhase: 'Test job created successfully',
      eta: 0,
      mode: 'simple'
    };

    jobStorage.setJob(testJob.id, testJob);
    
    return NextResponse.json({ 
      success: true, 
      jobId: testJob.id,
      message: 'Test job created successfully'
    });
  } catch (error: any) {
    console.error('Test job creation failed:', error);
    return NextResponse.json(
      { error: 'Failed to create test job', details: error?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}