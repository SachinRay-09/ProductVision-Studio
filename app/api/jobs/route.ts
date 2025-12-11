import { NextResponse } from 'next/server';
import { jobStorage } from '@/lib/storage';

export async function GET() {
  try {
    const jobs = jobStorage.getAllJobs();
    return NextResponse.json(jobs);
  } catch (error) {
    console.error('Jobs API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}
