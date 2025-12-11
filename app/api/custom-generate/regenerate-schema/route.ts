import { NextRequest, NextResponse } from 'next/server';
import { OllamaClient } from '@/lib/ollama';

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

    console.log('Regenerating schema for simple mode...');
    
    const ollama = new OllamaClient();
    
    // Generate a new schema with different variation
    const variation = Math.floor(Math.random() * 6); // Random variation for regeneration
    const result = await ollama.generateCustomFIBOSchema(
      customProduct.description,
      customProduct.customSettings.aspectRatio,
      variation
    );

    // Create system prompt for display
    const angles = ['front view', 'three-quarter view', 'side view', 'top-down view', 'close-up detail', 'lifestyle context'];
    const lightingStyles = ['soft studio', 'dramatic key', 'natural window', 'rim lighting', 'high-key', 'low-key'];
    
    const angle = angles[variation % angles.length];
    const lighting = lightingStyles[variation % lightingStyles.length];

    const systemPrompt = `You are a professional product photography AI. Generate a JSON schema for FIBO AI image generation based on this user request.

User Request: ${customProduct.description}
Aspect Ratio: ${customProduct.customSettings.aspectRatio}
Variation ${variation + 1}: ${angle}, ${lighting}

Generate a complete FIBO schema with these exact fields:
{
  "prompt": "highly detailed product photography prompt incorporating the user's request, ${angle}, ${lighting}, professional studio quality, 8K, HDR",
  "camera": {
    "angle": "${angle}",
    "lens": "choose from: 50mm, 85mm, 24mm, 100mm macro",
    "distance": number between 0.5 and 3.0 meters
  },
  "lighting": {
    "key": number 0-100 (main light intensity),
    "fill": number 0-100 (fill light intensity),
    "rim": number 0-100 (rim light intensity)
  },
  "composition": {
    "background": "describe background style that complements the product",
    "palette": ["color1", "color2", "color3"]
  },
  "output": {
    "resolution": "1024x1024",
    "hdr": true
  }
}

Make the prompt cinematic, detailed, and professional. Incorporate all details from the user's request. Return ONLY valid JSON, no markdown.`;

    return NextResponse.json({
      success: true,
      schema: result,
      systemPrompt: systemPrompt,
      ollamaResponse: JSON.stringify(result, null, 2),
      settings: customProduct.customSettings,
      product: customProduct,
      message: 'Schema regenerated successfully. Review and approve to proceed with generation.'
    });

  } catch (error: any) {
    console.error('Simple mode schema regeneration failed:', error);
    return NextResponse.json(
      { error: 'Failed to regenerate schema', details: error?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}