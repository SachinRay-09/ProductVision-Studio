import { NextResponse } from 'next/server';
import { orchestrator } from '@/lib/agents';
import axios from 'axios';

export async function GET() {
  try {
    const health = await orchestrator.checkHealth();
    
    // Get additional system info
    let ollamaInfo = {};
    let comfyuiInfo = {};
    
    try {
      const ollamaResponse = await axios.get('http://localhost:11434/api/tags', { timeout: 3000 });
      ollamaInfo = {
        models: ollamaResponse.data.models?.map((m: any) => m.name) || [],
        ready: true,
      };
    } catch (error) {
      ollamaInfo = { ready: false };
    }
    
    try {
      const comfyuiResponse = await axios.get('http://localhost:8188/system_stats', { timeout: 3000 });
      comfyuiInfo = {
        ready: true,
        stats: comfyuiResponse.data,
      };
    } catch (error) {
      comfyuiInfo = { ready: false };
    }
    
    return NextResponse.json({
      ...health,
      ollama: ollamaInfo,
      comfyui: comfyuiInfo,
      timestamp: Date.now(),
    });
  } catch (error) {
    return NextResponse.json(
      { 
        error: 'Health check failed', 
        ollama: { ready: false }, 
        comfyui: { ready: false },
        timestamp: Date.now(),
      },
      { status: 500 }
    );
  }
}

// Add runtime config for edge compatibility
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
