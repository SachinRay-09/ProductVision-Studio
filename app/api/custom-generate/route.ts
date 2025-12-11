import { NextRequest, NextResponse } from 'next/server';
import { orchestrator } from '@/lib/agents';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, numImages, aspectRatio, styles } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: 'Invalid prompt - must be a non-empty string' },
        { status: 400 }
      );
    }

    // Convert simple form data to custom product format
    const customProduct = {
      name: prompt.split(' ').slice(0, 3).join(' '), // First 3 words as name
      description: prompt.trim(),
      category: 'Custom',
      style: 'custom',
      customSettings: {
        numImages: Math.min(Math.max(numImages || 4, 1), 12),
        aspectRatio: aspectRatio || '1:1',
        styles: styles || []
      }
    };

    const jobId = await orchestrator.startCustomGeneration(customProduct);

    return NextResponse.json({ 
      jobId, 
      status: 'queued',
      mode: 'simple',
      estimatedTime: customProduct.customSettings.numImages * 25 // 25 seconds per image
    });
  } catch (error) {
    console.error('Custom generation API error:', error);
    return NextResponse.json(
      { error: 'Failed to start custom generation' },
      { status: 500 }
    );
  }
}