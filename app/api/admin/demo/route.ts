import { NextResponse } from 'next/server';
import { orchestrator } from '@/lib/agents';
import { Product } from '@/lib/types';

// Random product prompts for judge demo
const RANDOM_PRODUCTS: Product[] = [
  {
    id: 'demo-1',
    name: 'Luxury Watch',
    description: 'Premium Swiss timepiece with leather strap and gold accents',
    category: 'Luxury',
    style: 'minimalist',
  },
  {
    id: 'demo-2', 
    name: 'Artisan Coffee',
    description: 'Single-origin Ethiopian coffee beans in premium packaging',
    category: 'Food & Beverage',
    style: 'casual',
  },
  {
    id: 'demo-3',
    name: 'Designer Sunglasses',
    description: 'Polarized aviator sunglasses with titanium frame',
    category: 'Fashion',
    style: 'luxury',
  },
  {
    id: 'demo-4',
    name: 'Wireless Headphones',
    description: 'Premium noise-canceling headphones with sleek design',
    category: 'Electronics',
    style: 'luxury',
  },
  {
    id: 'demo-5',
    name: 'Organic Skincare',
    description: 'Natural face cream with botanical ingredients in glass jar',
    category: 'Beauty',
    style: 'minimalist',
  },
  {
    id: 'demo-6',
    name: 'Craft Beer',
    description: 'Artisanal IPA in elegant bottle with custom label design',
    category: 'Food & Beverage',
    style: 'casual',
  },
];

export async function POST() {
  try {
    console.log('[ADMIN DEMO API] Starting judge demo generation...');
    
    // Select 3 random products
    const shuffled = [...RANDOM_PRODUCTS].sort(() => 0.5 - Math.random());
    const selectedProducts = shuffled.slice(0, 3);
    
    console.log('[ADMIN DEMO API] Selected products:', selectedProducts.map(p => p.name));
    
    // For admin demo, generate only 3 images (1 per product) for faster demo
    const jobId = await orchestrator.startAdminDemo(selectedProducts);
    
    console.log('[ADMIN DEMO API] Started job:', jobId);
    
    // Verify job was created
    const createdJob = orchestrator.getJob(jobId);
    console.log('[ADMIN DEMO API] Created job verification:', createdJob ? 'SUCCESS' : 'FAILED');
    if (createdJob) {
      console.log('[ADMIN DEMO API] Job details:', {
        id: createdJob.id,
        status: createdJob.status,
        mode: createdJob.mode,
        currentPhase: createdJob.currentPhase
      });
    }
    
    return NextResponse.json({ 
      jobId, 
      status: 'queued',
      products: selectedProducts.map(p => ({ id: p.id, name: p.name })),
      totalImages: 3, // 3 products × 1 image each (front angle, soft-studio lighting)
      message: 'Generating 3 quick demo images (1 per product)'
    });
  } catch (error) {
    console.error('[ADMIN DEMO API] Generation failed:', error);
    console.error('[ADMIN DEMO API] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { error: 'Failed to start admin demo generation' },
      { status: 500 }
    );
  }
}