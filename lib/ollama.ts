import axios from 'axios';
import { FIBOSchema, Product } from './types';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

export class OllamaClient {
  private baseUrl: string;

  constructor(baseUrl: string = OLLAMA_URL) {
    this.baseUrl = baseUrl;
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/tags`, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      console.error('Ollama health check failed:', error);
      return false;
    }
  }

  /**
   * Generate FIBO schema using Gemma 2 with retry logic
   * Returns structured JSON for ComfyUI workflow
   */
  async generateFIBOSchema(
    product: Product, 
    angle: string, 
    lighting: string,
    retryCount: number = 0
  ): Promise<FIBOSchema> {
    const prompt = this.buildPrompt(product, angle, lighting);
    const maxRetries = 3;
    
    try {
      console.log(`[Ollama] Basic schema attempt ${retryCount + 1}/${maxRetries} - Sending request to gemma3:4b`);
      console.log(`[Ollama] Endpoint: ${this.baseUrl}/api/generate`);
      
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model: 'gemma3:4b',
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.7,
          top_p: 0.9,
        }
      }, {
        timeout: 45000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const generatedText = response.data.response;
      console.log(`[Ollama] Basic response received (${generatedText?.length} chars):`, generatedText?.substring(0, 200));
      
      if (!generatedText || generatedText.trim().length === 0) {
        throw new Error('Empty response from Ollama');
      }

      let schema;
      try {
        schema = JSON.parse(generatedText);
      } catch (parseError: any) {
        console.error(`[Ollama] Basic JSON parse error:`, parseError);
        throw new Error(`Invalid JSON response: ${parseError?.message || 'Parse failed'}`);
      }

      // Validate that we have a proper schema
      if (!schema || typeof schema !== 'object') {
        throw new Error('Invalid schema structure received');
      }
      
      const validatedSchema = this.validateAndFixSchema(schema, product, angle, lighting);
      console.log(`[Ollama] Successfully generated and validated basic schema`);
      
      return validatedSchema;
    } catch (error: any) {
      console.error(`[Ollama] Basic attempt ${retryCount + 1} failed:`, error?.message || error);
      
      if (retryCount < maxRetries - 1) {
        console.log(`[Ollama] Basic retrying in 2 seconds... (${retryCount + 2}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.generateFIBOSchema(product, angle, lighting, retryCount + 1);
      } else {
        console.error(`[Ollama] All ${maxRetries} basic attempts failed. Using fallback schema.`);
        return this.getFallbackSchema(product, angle, lighting);
      }
    }
  }

  /**
   * Unload Ollama from VRAM to free memory for ComfyUI
   * Critical for 6GB VRAM optimization
   */
  async unloadFromVRAM(): Promise<void> {
    try {
      // Delete all running models to free VRAM
      await axios.delete(`${this.baseUrl}/api/ps`);
      console.log('✓ Ollama unloaded from VRAM');
    } catch (error) {
      console.warn('Failed to unload Ollama:', error);
    }
  }

  /**
   * Generate JSON using Gemma 2 with custom prompt and retry logic
   */
  async generateJSON(prompt: string, retryCount: number = 0): Promise<any> {
    const maxRetries = 3;
    
    try {
      console.log(`[Ollama] JSON generation attempt ${retryCount + 1}/${maxRetries} - Sending request to gemma3:4b`);
      
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model: 'gemma3:4b',
        prompt: `${prompt}\n\nRespond with VALID JSON only:`,
        format: 'json',
        stream: false,
      }, {
        timeout: 45000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const generatedText = response.data.response;
      console.log(`[Ollama] JSON response received (${generatedText?.length} chars):`, generatedText?.substring(0, 200));
      
      if (!generatedText || generatedText.trim().length === 0) {
        throw new Error('Empty response from Ollama');
      }

      try {
        return JSON.parse(generatedText);
      } catch (parseError: any) {
        console.error(`[Ollama] JSON parse error:`, parseError);
        throw new Error(`Invalid JSON response: ${parseError?.message || 'Parse failed'}`);
      }
    } catch (error: any) {
      console.error(`[Ollama] JSON attempt ${retryCount + 1} failed:`, error?.message || error);
      
      if (retryCount < maxRetries - 1) {
        console.log(`[Ollama] JSON retrying in 2 seconds... (${retryCount + 2}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.generateJSON(prompt, retryCount + 1);
      } else {
        console.error(`[Ollama] All ${maxRetries} JSON attempts failed.`);
        throw error;
      }
    }
  }

  private buildPrompt(product: Product, angle: string, lighting: string): string {
    return `You are a professional product photography AI assistant. Your task is to generate a JSON schema for FIBO AI image generation.

PRODUCT INFORMATION:
Product Name: ${product.name}
Product Description: ${product.description}
Product Category: ${product.category}
Product Style: ${product.style}
Camera Angle: ${angle}
Lighting Setup: ${lighting}

IMPORTANT: You must include the EXACT product name "${product.name}" in the prompt field. This is critical for accurate image generation.

Generate a complete FIBO schema with these exact fields:
{
  "prompt": "Professional ${product.style} product photography of ${product.name}, ${angle} angle, ${lighting} lighting, studio quality, 8K, HDR, commercial photography",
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
    "background": "describe background style",
    "palette": ["color1", "color2", "color3"]
  },
  "output": {
    "resolution": "1024x1024",
    "hdr": true
  }
}

CRITICAL REQUIREMENTS:
1. The "prompt" field MUST contain the product name "${product.name}"
2. Make the prompt detailed and cinematic
3. Match the ${product.style} style
4. Return ONLY valid JSON, no markdown or explanations
5. Ensure all fields are properly filled`;
  }

  private validateAndFixSchema(schema: any, product: Product, angle: string, lighting: string): FIBOSchema {
    // Ensure the prompt contains the product name
    let prompt = schema.prompt || `Professional ${product.style} product photography of ${product.name}, ${angle} angle, ${lighting} lighting, studio quality, 8K, HDR`;
    
    // If the prompt doesn't contain the product name, add it
    if (!prompt.toLowerCase().includes(product.name.toLowerCase())) {
      prompt = `Professional ${product.style} product photography of ${product.name}, ${prompt}`;
    }

    return {
      prompt: prompt,
      camera: {
        angle: angle,
        lens: schema.camera?.lens || '50mm',
        distance: schema.camera?.distance || 1.5,
      },
      lighting: {
        key: schema.lighting?.key || 80,
        fill: schema.lighting?.fill || 40,
        rim: schema.lighting?.rim || 60,
      },
      composition: {
        background: schema.composition?.background || 'clean white studio background',
        palette: schema.composition?.palette || ['#FFFFFF', '#F5F5F5', '#E0E0E0'],
      },
      output: {
        resolution: '1024x1024',
        hdr: true,
      },
    };
  }

  /**
   * Generate professional FIBO schema with reference image support
   */
  async generateProfessionalSchema(
    product: Product, 
    referenceImageBase64: string | null, 
    settings: any,
    retryCount: number = 0
  ): Promise<{ schema: FIBOSchema; prompt: string; rawResponse: string }> {
    const prompt = this.buildProfessionalPrompt(product, referenceImageBase64, settings);
    const maxRetries = 3;
    
    try {
      console.log(`[Ollama] Attempt ${retryCount + 1}/${maxRetries} - Sending request to gemma3:4b`);
      console.log(`[Ollama] Endpoint: ${this.baseUrl}/api/generate`);
      
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model: 'gemma3:4b',
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.7,
          top_p: 0.9,
        }
      }, {
        timeout: 45000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const generatedText = response.data.response;
      console.log(`🔍 [DEBUG] Ollama Response received (${generatedText?.length} chars)`);
      console.log(`📝 [DEBUG] Full Ollama Response:`, generatedText);
      
      if (!generatedText || generatedText.trim().length === 0) {
        throw new Error('Empty response from Ollama');
      }

      let schema;
      try {
        schema = JSON.parse(generatedText);
        console.log(`✅ [DEBUG] JSON parsing successful`);
        console.log(`📋 [DEBUG] Parsed schema:`, JSON.stringify(schema, null, 2));
      } catch (parseError: any) {
        console.error(`❌ [DEBUG] JSON parse error:`, parseError);
        console.log(`🔍 [DEBUG] Raw response that failed to parse:`, generatedText);
        throw new Error(`Invalid JSON response: ${parseError?.message || 'Parse failed'}`);
      }

      // Validate that we have a proper schema
      console.log(`🔍 [DEBUG] Validating schema structure...`);
      console.log(`📝 [DEBUG] Schema has prompt:`, !!schema.prompt);
      console.log(`📝 [DEBUG] Schema has camera:`, !!schema.camera);
      console.log(`📝 [DEBUG] Schema has lighting:`, !!schema.lighting);
      console.log(`📝 [DEBUG] Schema has composition:`, !!schema.composition);
      
      if (!schema || typeof schema !== 'object' || !schema.prompt) {
        console.error(`❌ [DEBUG] Invalid schema structure:`, schema);
        throw new Error('Invalid schema structure received');
      }
      
      const validatedSchema = this.validateProfessionalSchema(schema, product, settings);
      console.log(`[Ollama] Successfully generated and validated schema`);
      
      return {
        schema: validatedSchema,
        prompt,
        rawResponse: generatedText
      };
    } catch (error: any) {
      console.error(`[Ollama] Attempt ${retryCount + 1} failed:`, error?.message || error);
      
      if (retryCount < maxRetries - 1) {
        console.log(`[Ollama] Retrying in 2 seconds... (${retryCount + 2}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.generateProfessionalSchema(product, referenceImageBase64, settings, retryCount + 1);
      } else {
        console.error(`[Ollama] All ${maxRetries} attempts failed. Using fallback schema.`);
        const fallbackSchema = this.getProfessionalFallbackSchema(product, settings);
        return {
          schema: fallbackSchema,
          prompt,
          rawResponse: JSON.stringify(fallbackSchema, null, 2)
        };
      }
    }
  }

  /**
   * Generate custom FIBO schema from user prompt with retry logic
   */
  async generateCustomFIBOSchema(
    userPrompt: string, 
    aspectRatio: string, 
    variation: number,
    retryCount: number = 0
  ): Promise<FIBOSchema> {
    const prompt = this.buildCustomPrompt(userPrompt, aspectRatio, variation);
    const maxRetries = 3;
    
    try {
      console.log(`[Ollama] Custom schema attempt ${retryCount + 1}/${maxRetries} - Sending request to gemma3:4b`);
      console.log(`[Ollama] Endpoint: ${this.baseUrl}/api/generate`);
      
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model: 'gemma3:4b',
        prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.8,
          top_p: 0.9,
        }
      }, {
        timeout: 45000,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const generatedText = response.data.response;
      console.log(`[Ollama] Custom response received (${generatedText?.length} chars):`, generatedText?.substring(0, 200));
      
      if (!generatedText || generatedText.trim().length === 0) {
        throw new Error('Empty response from Ollama');
      }

      let schema;
      try {
        schema = JSON.parse(generatedText);
      } catch (parseError: any) {
        console.error(`[Ollama] Custom JSON parse error:`, parseError);
        throw new Error(`Invalid JSON response: ${parseError?.message || 'Parse failed'}`);
      }

      // Validate that we have a proper schema
      if (!schema || typeof schema !== 'object' || !schema.prompt) {
        throw new Error('Invalid schema structure received');
      }
      
      const validatedSchema = this.validateCustomSchema(schema, userPrompt, aspectRatio);
      console.log(`[Ollama] Successfully generated and validated custom schema`);
      
      return validatedSchema;
    } catch (error: any) {
      console.error(`[Ollama] Custom attempt ${retryCount + 1} failed:`, error?.message || error);
      
      if (retryCount < maxRetries - 1) {
        console.log(`[Ollama] Custom retrying in 2 seconds... (${retryCount + 2}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.generateCustomFIBOSchema(userPrompt, aspectRatio, variation, retryCount + 1);
      } else {
        console.error(`[Ollama] All ${maxRetries} custom attempts failed. Using fallback schema.`);
        return this.getCustomFallbackSchema(userPrompt, aspectRatio, variation);
      }
    }
  }

  private buildCustomPrompt(userPrompt: string, aspectRatio: string, variation: number): string {
    const angles = ['front view', 'three-quarter view', 'side view', 'top-down view', 'close-up detail', 'lifestyle context'];
    const lightingStyles = ['soft studio', 'dramatic key', 'natural window', 'rim lighting', 'high-key', 'low-key'];
    
    const angle = angles[variation % angles.length];
    const lighting = lightingStyles[variation % lightingStyles.length];

    return `You are a professional product photography AI assistant. Your task is to generate a JSON schema for FIBO AI image generation based on the user's request.

USER REQUEST: ${userPrompt}
ASPECT RATIO: ${aspectRatio}
VARIATION: ${variation + 1} (${angle}, ${lighting})

IMPORTANT: You must include the EXACT product mentioned in the user request in the prompt field. This is critical for accurate image generation.

Generate a complete FIBO schema with these exact fields:
{
  "prompt": "Professional product photography of [PRODUCT FROM USER REQUEST], ${angle}, ${lighting}, studio quality, 8K, HDR, commercial photography",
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

CRITICAL REQUIREMENTS:
1. The "prompt" field MUST contain the exact product mentioned in the user request
2. Make the prompt detailed and cinematic
3. Incorporate all details from the user's request: "${userPrompt}"
4. Return ONLY valid JSON, no markdown or explanations
5. Ensure all fields are properly filled`;
  }

  private validateCustomSchema(schema: any, userPrompt: string, _aspectRatio: string): FIBOSchema {
    // Ensure the prompt contains the user's product request
    let prompt = schema.prompt || `Professional product photography: ${userPrompt}, studio quality, 8K, HDR, commercial photography`;
    
    // Extract key product terms from user prompt and ensure they're in the generated prompt
    const userWords = userPrompt.toLowerCase().split(' ');
    const productKeywords = userWords.filter(word => word.length > 3); // Filter out small words
    
    // Check if main product keywords are in the prompt
    const promptLower = prompt.toLowerCase();
    const missingKeywords = productKeywords.filter(keyword => !promptLower.includes(keyword));
    
    // If important keywords are missing, prepend them
    if (missingKeywords.length > 0) {
      prompt = `Professional product photography of ${userPrompt}, ${prompt}`;
    }

    return {
      prompt: prompt,
      camera: {
        angle: schema.camera?.angle || 'front view',
        lens: schema.camera?.lens || '50mm',
        distance: schema.camera?.distance || 1.5,
      },
      lighting: {
        key: schema.lighting?.key || 80,
        fill: schema.lighting?.fill || 40,
        rim: schema.lighting?.rim || 60,
      },
      composition: {
        background: schema.composition?.background || 'clean professional studio background',
        palette: schema.composition?.palette || ['#FFFFFF', '#F5F5F5', '#E0E0E0'],
      },
      output: {
        resolution: '1024x1024',
        hdr: true,
      },
    };
  }

  private buildProfessionalPrompt(product: Product, referenceImageBase64: string | null, settings: any): string {
    console.log(`🔍 [DEBUG] Building professional prompt for Ollama`);
    console.log(`📝 [DEBUG] Product:`, product);
    console.log(`⚙️ [DEBUG] Settings:`, settings);
    console.log(`🖼️ [DEBUG] Has reference image:`, !!referenceImageBase64);
    
    const referenceContext = referenceImageBase64 
      ? `REFERENCE IMAGE PROVIDED: Analyze the uploaded reference image for style, composition, lighting direction, and color harmony. Use this as a guide for the generated schema.`
      : `NO REFERENCE IMAGE: Create an optimal schema based on product description and selected presets.`;

    const prompt = `You are a professional product photographer AI assistant. Your task is to create an advanced FIBO JSON schema for professional product photography.

${referenceContext}

PRODUCT INFORMATION:
- Product Name: ${product.name}
- Product Description: ${product.description}
- Product Category: ${product.category}
- Product Style: ${product.style}

PROFESSIONAL SETTINGS:
- Lighting Preset: ${settings.lighting}
- Style Preset: ${settings.stylePreset}
- Color Palette: ${settings.colorPalette.join(', ')}
- Aspect Ratio: ${settings.settings.aspectRatio}
- Camera Angle: ${settings.settings.cameraAngle}
- Lens: ${settings.settings.lens}
- Background: ${settings.settings.background}
- Structure Influence: ${settings.settings.structureInfluence}
- Style Consistency: ${settings.settings.styleConsistency}
- Negative Prompt: ${settings.settings.negativePrompt}

IMPORTANT: You must include the EXACT product name "${product.name}" in the prompt field. This is critical for accurate image generation.

Generate a complete professional FIBO schema with these exact fields:
{
  "prompt": "Professional ${settings.stylePreset} product photography of ${product.name}, ${settings.settings.cameraAngle} angle, ${settings.lighting} lighting, studio quality, 8K, HDR, commercial photography",
  "camera": {
    "angle": "${settings.settings.cameraAngle}",
    "lens": "${settings.settings.lens}",
    "distance": number between 0.8-2.5,
    "focus_point": "center | product | context"
  },
  "lighting": {
    "key": number 0-1,
    "fill": number 0-1,
    "rim": number 0-1,
    "backlight": number 0-1,
    "style": "${settings.lighting}",
    "key_light": {
      "intensity": number 0-1,
      "angle": number 0-180,
      "type": "hard | soft | diffused"
    },
    "fill_light": {
      "intensity": number 0-1,
      "type": "reflector | light"
    },
    "rim_light": {
      "intensity": number 0-1,
      "position": "left | right | both"
    }
  },
  "composition": {
    "background": "${settings.settings.background}",
    "palette": ${JSON.stringify(settings.colorPalette)},
    "foreground_elements": [],
    "depth_of_field": "shallow | medium | deep",
    "mood": "${settings.stylePreset}"
  },
  "output": {
    "resolution": "${settings.settings.aspectRatio}",
    "hdr": true,
    "bit_depth": "16-bit",
    "style_consistency": ${settings.settings.styleConsistency}
  },
  "structure_influence": ${settings.settings.structureInfluence},
  "negative_prompt": "${settings.settings.negativePrompt}"
}

CRITICAL REQUIREMENTS:
1. The "prompt" field MUST contain the product name "${product.name}"
2. Incorporate all professional settings and reference analysis
3. Return ONLY valid JSON, no markdown or explanations
4. Ensure all fields are properly filled`;

    console.log(`📤 [DEBUG] Generated prompt for Ollama:`, prompt);
    return prompt;
  }

  private validateProfessionalSchema(schema: any, product: Product, settings: any): FIBOSchema {
    console.log(`🔍 [DEBUG] Validating professional schema`);
    console.log(`📝 [DEBUG] Original schema prompt:`, schema.prompt);
    
    // Ensure the prompt contains the product name
    let prompt = schema.prompt || `Professional ${settings.stylePreset} product photography of ${product.name}, ${settings.settings.cameraAngle} angle, ${settings.lighting} lighting, studio quality, 8K, HDR`;
    
    // If the prompt doesn't contain the product name, add it
    if (!prompt.toLowerCase().includes(product.name.toLowerCase())) {
      console.log(`⚠️ [DEBUG] Product name missing from prompt, adding it`);
      prompt = `Professional ${settings.stylePreset} product photography of ${product.name}, ${prompt}`;
    }
    
    console.log(`✅ [DEBUG] Final validated prompt:`, prompt);
    console.log(`🔍 [DEBUG] Schema lighting values:`, {
      key: schema.lighting?.key,
      fill: schema.lighting?.fill,
      rim: schema.lighting?.rim,
      backlight: schema.lighting?.backlight
    });
    console.log(`🎨 [DEBUG] Schema composition:`, {
      background: schema.composition?.background,
      palette: schema.composition?.palette,
      mood: schema.composition?.mood
    });

    return {
      prompt: prompt,
      camera: {
        angle: settings.settings.cameraAngle,
        lens: settings.settings.lens,
        distance: schema.camera?.distance || 1.5,
        focus_point: schema.camera?.focus_point || 'product',
      },
      lighting: {
        key: schema.lighting?.key || 0.8,
        fill: schema.lighting?.fill || 0.4,
        rim: schema.lighting?.rim || 0.6,
        backlight: schema.lighting?.backlight || 0.2,
        style: settings.lighting,
        key_light: schema.lighting?.key_light || {
          intensity: 0.8,
          angle: 45,
          type: 'soft'
        },
        fill_light: schema.lighting?.fill_light || {
          intensity: 0.4,
          type: 'reflector'
        },
        rim_light: schema.lighting?.rim_light || {
          intensity: 0.6,
          position: 'both'
        }
      },
      composition: {
        background: settings.settings.background,
        palette: settings.colorPalette,
        foreground_elements: schema.composition?.foreground_elements || [],
        depth_of_field: schema.composition?.depth_of_field || 'medium',
        mood: settings.stylePreset,
      },
      output: {
        resolution: settings.settings.aspectRatio,
        hdr: true,
        bit_depth: '16-bit',
        style_consistency: settings.settings.styleConsistency,
      },
      structure_influence: settings.settings.structureInfluence,
      negative_prompt: settings.settings.negativePrompt,
    };
  }

  private getProfessionalFallbackSchema(product: Product, settings: any): FIBOSchema {
    return {
      prompt: `Professional ${settings.stylePreset} product photography of ${product.name}, ${settings.settings.cameraAngle} angle, ${settings.lighting} lighting setup, studio quality, 8K, HDR, commercial photography`,
      camera: {
        angle: settings.settings.cameraAngle,
        lens: settings.settings.lens,
        distance: 1.5,
        focus_point: 'product',
      },
      lighting: {
        key: 0.8,
        fill: 0.4,
        rim: 0.6,
        backlight: 0.2,
        style: settings.lighting,
        key_light: {
          intensity: 0.8,
          angle: 45,
          type: 'soft'
        },
        fill_light: {
          intensity: 0.4,
          type: 'reflector'
        },
        rim_light: {
          intensity: 0.6,
          position: 'both'
        }
      },
      composition: {
        background: settings.settings.background,
        palette: settings.colorPalette,
        foreground_elements: [],
        depth_of_field: 'medium',
        mood: settings.stylePreset,
      },
      output: {
        resolution: settings.settings.aspectRatio,
        hdr: true,
        bit_depth: '16-bit',
        style_consistency: settings.settings.styleConsistency,
      },
      structure_influence: settings.settings.structureInfluence,
      negative_prompt: settings.settings.negativePrompt,
    };
  }

  private getCustomFallbackSchema(userPrompt: string, _aspectRatio: string, variation: number): FIBOSchema {
    const angles = ['front', 'three-quarter', 'side', 'top-down'];
    const angle = angles[variation % angles.length];

    return {
      prompt: `Professional product photography: ${userPrompt}, ${angle} angle, studio lighting, clean background, high quality, 8K, HDR, commercial photography`,
      camera: {
        angle,
        lens: '50mm',
        distance: 1.5,
      },
      lighting: {
        key: 80,
        fill: 40,
        rim: 60,
      },
      composition: {
        background: 'professional studio background',
        palette: ['#FFFFFF', '#F5F5F5', '#E0E0E0'],
      },
      output: {
        resolution: '1024x1024',
        hdr: true,
      },
    };
  }

  private getFallbackSchema(product: Product, angle: string, lighting: string): FIBOSchema {
    const stylePrompts = {
      minimalist: 'clean, simple, white background, soft shadows',
      luxury: 'elegant, premium, dramatic lighting, rich textures',
      casual: 'natural, lifestyle, warm tones, relaxed atmosphere',
    };

    return {
      prompt: `Professional ${product.style} product photography of ${product.name}, ${angle} camera angle, ${lighting} lighting setup, ${stylePrompts[product.style]}, studio quality, 8K, HDR, commercial photography`,
      camera: {
        angle,
        lens: '50mm',
        distance: 1.5,
      },
      lighting: {
        key: 80,
        fill: 40,
        rim: 60,
      },
      composition: {
        background: 'professional studio background',
        palette: ['#FFFFFF', '#F5F5F5', '#E0E0E0'],
      },
      output: {
        resolution: '1024x1024',
        hdr: true,
      },
    };
  }
}
