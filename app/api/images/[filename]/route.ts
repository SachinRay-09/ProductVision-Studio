import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = params.filename;
    
    // Try multiple possible ComfyUI output locations
    const possiblePaths = [
      path.join('D:', 'AI', 'ComfyUI_windows_portable', 'ComfyUI', 'output', filename),
      path.join(process.cwd(), '..', 'ComfyUI', 'output', filename),
      path.join(process.cwd(), '..', '..', 'ComfyUI', 'output', filename),
      path.join('C:', 'ComfyUI', 'output', filename),
    ];
    
    let imagePath: string | null = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        imagePath = p;
        break;
      }
    }
    
    if (!imagePath) {
      console.error(`Image not found: ${filename}`);
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      );
    }
    
    const imageBuffer = fs.readFileSync(imagePath);
    const ext = path.extname(filename).toLowerCase();
    const contentType = ext === '.png' ? 'image/png' : 'image/jpeg';
    
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Image serving error:', error);
    return NextResponse.json(
      { error: 'Failed to serve image' },
      { status: 500 }
    );
  }
}
