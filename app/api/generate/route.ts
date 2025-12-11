import { NextRequest, NextResponse } from 'next/server';
import { orchestrator } from '@/lib/agents';
import { Product } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { products } = body as { products: Product[] };

    if (!products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: 'Invalid products array' },
        { status: 400 }
      );
    }

    const jobId = await orchestrator.startGeneration(products);

    return NextResponse.json({ jobId, status: 'queued' });
  } catch (error) {
    console.error('Generation API error:', error);
    return NextResponse.json(
      { error: 'Failed to start generation' },
      { status: 500 }
    );
  }
}
