import { NextRequest, NextResponse } from 'next/server';
import { OllamaClient } from '@/lib/ollama';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { product, referenceImage, lighting, stylePreset, colorPalette, settings } = body;

    if (!product || !product.name || !product.description) {
      return NextResponse.json(
        { error: 'Invalid product data - name and description required' },
        { status: 400 }
      );
    }

    const professionalData = {
      product,
      referenceImage,
      lighting: lighting || 'studio_3point',
      stylePreset: stylePreset || 'luxury',
      colorPalette: colorPalette || ['#ffffff', '#f5f5f5', '#e0e0e0'],
      settings: {
        aspectRatio: settings?.aspectRatio || '1024x1024',
        numImages: Math.min(Math.max(settings?.numImages || 4, 1), 12),
        cameraAngle: settings?.cameraAngle || 'hero',
        lens: settings?.lens || '50mm',
        background: settings?.background || 'white_studio',
        structureInfluence: Math.min(Math.max(settings?.structureInfluence || 0.75, 0), 1),
        styleConsistency: Math.min(Math.max(settings?.styleConsistency || 0.8, 0.3), 1),
        negativePrompt: settings?.negativePrompt || 'blurry, low quality, distorted, watermark, text, logo'
      }
    };

    console.log('Generating preview schema for professional mode...');
    
    const ollama = new OllamaClient();
    
    // Generate a single schema as preview with prompt and response
    const result = await ollama.generateProfessionalSchema(
      professionalData.product,
      professionalData.referenceImage,
      professionalData
    );

    return NextResponse.json({
      success: true,
      schema: result.schema,
      systemPrompt: result.prompt,
      ollamaResponse: result.rawResponse,
      settings: professionalData.settings,
      product: professionalData.product,
      message: 'Schema generated successfully. Review and approve to proceed with generation.'
    });

  } catch (error: any) {
    console.error('Schema preview generation failed:', error);
    return NextResponse.json(
      { error: 'Failed to generate schema preview', details: error?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}