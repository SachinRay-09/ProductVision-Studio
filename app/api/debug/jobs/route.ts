import { NextRequest, NextResponse } from 'next/server';
import { jobStorage } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const allJobs = jobStorage.getAllJobs();
    
    return NextResponse.json({
      totalJobs: allJobs.length,
      jobs: allJobs.map(job => ({
        id: job.id,
        status: job.status,
        progress: job.progress,
        currentPhase: job.currentPhase,
        mode: job.mode,
        imageCount: job.images.length
      }))
    });
  } catch (error) {
    console.error('Debug jobs API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch debug info' },
      { status: 500 }
    );
  }
}