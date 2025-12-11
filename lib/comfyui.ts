import axios from 'axios';
import * as fs from 'fs';
import { FIBOSchema } from './types';

const COMFYUI_URL = process.env.NEXT_PUBLIC_COMFYUI_URL || 'http://localhost:8188';
const BRIA_API_KEY = process.env.NEXT_PUBLIC_BRIA_API_KEY || 'eyJ0eXBlIjoiY29tZnkiLCJhcGlLZXkiOiJhMGVhMTIyOGMxNTU0OWY1OGY1ODg3MTBiYTUyNTFiZCJ9';

export class ComfyUIClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string = COMFYUI_URL, apiKey: string = BRIA_API_KEY) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/system_stats`, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      console.error('ComfyUI health check failed:', error);
      return false;
    }
  }

  /**
   * Generate image using FIBO with sequential VRAM management
   * Optimized for 6GB VRAM (RTX 3050)
   */
  async generateImage(schema: FIBOSchema, productId: string): Promise<string> {
    try {
      // Build FIBO workflow from schema with productId in filename
      const workflow = this.buildFIBOWorkflow(schema, productId);
      
      // Queue the prompt
      const queueResponse = await axios.post(`${this.baseUrl}/prompt`, {
        prompt: workflow,
        client_id: productId,
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      const promptId = queueResponse.data.prompt_id;
      
      // Poll for completion (sequential for 6GB VRAM)
      const imageUrl = await this.pollForCompletion(promptId);
      
      // Clean up temporary reference image if it was created
      this.cleanupTempFiles();
      
      return imageUrl;
    } catch (error) {
      console.error('ComfyUI generation failed:', error);
      throw error;
    }
  }

  /**
   * Generate FIBO image with full control
   * Returns base64 encoded image
   */
  async generateFIBO(schema: FIBOSchema, filenamePrefix?: string): Promise<string> {
    try {
      const workflow = this.buildFIBOWorkflow(schema, filenamePrefix);
      
      const response = await axios.post(`${this.baseUrl}/prompt`, {
        prompt: workflow,
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      const { prompt_id } = response.data;

      // Poll for completion
      while (true) {
        const history = await axios.get(`${this.baseUrl}/history/${prompt_id}`);
        const data = history.data;

        if (data[prompt_id]?.outputs) {
          const outputs = Object.values(data[prompt_id].outputs) as any[];
          for (const output of outputs) {
            if (output.images && output.images.length > 0) {
              const img = output.images[0];
              const blob = await axios.get(
                `${this.baseUrl}/view?filename=${img.filename}&subfolder=${img.subfolder || ''}&type=output`,
                { responseType: 'arraybuffer' }
              );
              return Buffer.from(blob.data).toString('base64');
            }
          }
        }

        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (error) {
      console.error('FIBO generation failed:', error);
      throw error;
    }
  }

  /**
   * Generate professional image with BriaTailoredGen (supports reference images)
   */
  async generateProfessionalImage(
    schema: FIBOSchema, 
    referenceImageBase64: string | null, 
    filenamePrefix?: string
  ): Promise<string> {
    try {
      console.log('🔍 [DEBUG] Professional Image Generation Started');
      console.log('📋 [DEBUG] Schema received:', JSON.stringify(schema, null, 2));
      console.log('🖼️ [DEBUG] Reference image provided:', !!referenceImageBase64);
      if (referenceImageBase64) {
        console.log('📏 [DEBUG] Reference image size:', referenceImageBase64.length, 'characters');
        console.log('🔗 [DEBUG] Reference image format:', referenceImageBase64.substring(0, 50) + '...');
      }
      
      const workflow = this.buildProfessionalWorkflow(schema, referenceImageBase64, filenamePrefix);
      
      console.log('⚙️ [DEBUG] Generated workflow:', JSON.stringify(workflow, null, 2));
      
      const response = await axios.post(`${this.baseUrl}/prompt`, {
        prompt: workflow,
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      const { prompt_id } = response.data;

      // Poll for completion
      while (true) {
        const history = await axios.get(`${this.baseUrl}/history/${prompt_id}`);
        const data = history.data;

        if (data[prompt_id]?.outputs) {
          const outputs = Object.values(data[prompt_id].outputs) as any[];
          for (const output of outputs) {
            if (output.images && output.images.length > 0) {
              const img = output.images[0];
              return `${this.baseUrl}/view?filename=${img.filename}&subfolder=${img.subfolder || ''}&type=output`;
            }
          }
        }

        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (error) {
      console.error('Professional generation failed:', error);
      throw error;
    }
  }

  private buildProfessionalWorkflow(
    schema: FIBOSchema, 
    referenceImageBase64: string | null, 
    filenamePrefix: string = "ProductVision_Professional"
  ): any {
    const negativePrompt = schema.negative_prompt || "blurry, low quality, distorted, watermark, text, logo, bad anatomy, deformed, ugly";
    
    console.log('🏗️ [DEBUG] Building professional workflow');
    console.log('📝 [DEBUG] Negative prompt:', negativePrompt);
    console.log('🎯 [DEBUG] Structure influence:', schema.structure_influence);
    
    if (referenceImageBase64) {
      console.log('🖼️ [DEBUG] Processing reference image workflow');
      
      // Step 1: Save the base64 image to a temporary file that ComfyUI can load
      const tempImagePath = this.saveBase64ToTempFile(referenceImageBase64);
      console.log('💾 [DEBUG] Temp image path:', tempImagePath);
      
      // If temp file creation failed, fall back to enhanced workflow without reference
      if (!tempImagePath) {
        console.log('⚠️ [DEBUG] Reference image processing failed, using enhanced prompt instead');
        const enhancedPrompt = `${schema.prompt}. Style reference: match the composition, lighting, and aesthetic of the provided reference image. Maintain similar camera angle, color palette, and overall mood while featuring the specified product.`;
        console.log('📝 [DEBUG] Enhanced prompt fallback:', enhancedPrompt);
        return this.buildEnhancedWorkflow(schema, enhancedPrompt, filenamePrefix);
      }
      
      console.log('✅ [DEBUG] Reference image saved successfully, building workflow with image input');
      
      const workflow = {
        "0": {
          "inputs": {
            "image": tempImagePath
          },
          "class_type": "LoadImage"
        },
        "1": {
          "inputs": {
            "api_key": this.apiKey,
            "prompt": schema.prompt,
            "negative_prompt": negativePrompt,
            "aspect_ratio": this.getAspectRatioFromResolution(schema.output.resolution),
            "seed": Math.floor(Math.random() * 2147483647),
            
            // Professional parameters with reference image
            "steps_num": this.getStepsFromLighting(schema.lighting),
            "prompt_enhancement": 1,
            "text_guidance_scale": this.getGuidanceFromLighting(schema.lighting),
            "medium": this.getMediumFromStyle(schema.composition?.mood || "photography"),
            
            // Reference image as image prompt - Connected from LoadImage node
            "image_prompt_image": ["0", 0],  // Connect to loaded image
            "image_prompt_mode": "regular",  // Use full reference influence
            "image_prompt_scale": schema.structure_influence || 0.75,
            
            // Advanced lighting control via ControlNet
            "guidance_method_1": "controlnet_recoloring",
            "guidance_method_1_scale": this.getLightingInfluence(schema.lighting),
            
            "content_moderation": 0
          },
          "class_type": "Text2ImageBaseNode"
        },
        "2": {
          "inputs": {
            "images": ["1", 0],
            "filename_prefix": filenamePrefix
          },
          "class_type": "SaveImage"
        }
      };
      
      console.log('🔍 [DEBUG] Professional workflow with reference image:', JSON.stringify(workflow, null, 2));
      console.log('📊 [DEBUG] Workflow validation:');
      console.log('- LoadImage node (0):', !!workflow["0"]);
      console.log('- Text2ImageBaseNode (1):', !!workflow["1"]);
      console.log('- SaveImage node (2):', !!workflow["2"]);
      console.log('- Image connection:', workflow["1"]?.inputs?.image_prompt_image);
      console.log('- Image prompt scale:', workflow["1"]?.inputs?.image_prompt_scale);
      console.log('- Image prompt mode:', workflow["1"]?.inputs?.image_prompt_mode);
      
      return workflow;
    } else {
      // Use enhanced workflow without reference image
      return this.buildFIBOWorkflow(schema, filenamePrefix);
    }
  }

  private getAspectRatioFromResolution(resolution: string): string {
    const ratioMap: Record<string, string> = {
      "1024x1024": "1:1",
      "1024x1280": "4:5",
      "1024x1365": "3:4",
      "1365x768": "16:9",
      "1365x910": "3:2",
      "1365x585": "21:9"
    };
    return ratioMap[resolution] || "1:1";
  }

  private buildFIBOWorkflow(schema: FIBOSchema, filenamePrefix: string = "ProductVision_FIBO"): any {
    const negativePrompt = schema.negative_prompt || "blurry, low quality, distorted, watermark, text, logo, bad anatomy, deformed, ugly";
    
    // Advanced FIBO API workflow using Bria Text2ImageBaseNode
    // This node supports advanced parameters that utilize our preset values
    return {
      "1": {
        "inputs": {
          "api_key": this.apiKey,
          "prompt": schema.prompt,
          "negative_prompt": negativePrompt,
          "aspect_ratio": this.getAspectRatioFromResolution(schema.output.resolution),
          "seed": Math.floor(Math.random() * 2147483647),
          
          // Advanced parameters utilizing preset values
          "steps_num": this.getStepsFromLighting(schema.lighting),
          "prompt_enhancement": 1,  // Enable prompt enhancement
          "text_guidance_scale": this.getGuidanceFromLighting(schema.lighting),
          "medium": this.getMediumFromStyle(schema.composition?.mood || "photography"),
          
          // ControlNet guidance for lighting control (if available)
          "guidance_method_1": "controlnet_recoloring",
          "guidance_method_1_scale": this.getLightingInfluence(schema.lighting),
          
          // Image prompt settings for style consistency
          "image_prompt_mode": "style_only",
          "image_prompt_scale": schema.structure_influence || 0.75,
          
          "content_moderation": 0
        },
        "class_type": "Text2ImageBaseNode"  // Advanced Bria node with full parameter support
      },
      "2": {
        "inputs": {
          "images": ["1", 0],
          "filename_prefix": filenamePrefix
        },
        "class_type": "SaveImage"
      }
    };
  }

  private async pollForCompletion(promptId: string, maxAttempts: number = 60): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Poll every 2s
      
      try {
        const historyResponse = await axios.get(`${this.baseUrl}/history/${promptId}`);
        const history = historyResponse.data[promptId];
        
        if (history && history.outputs) {
          // Extract image from outputs
          const outputs = Object.values(history.outputs) as any[];
          for (const output of outputs) {
            if (output.images && output.images.length > 0) {
              const image = output.images[0];
              return `${this.baseUrl}/view?filename=${image.filename}&subfolder=${image.subfolder || ''}&type=${image.type}`;
            }
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }
    
    throw new Error('Image generation timeout');
  }

  async getQueueStatus(): Promise<{ pending: number; running: number }> {
    try {
      const response = await axios.get(`${this.baseUrl}/queue`);
      return {
        pending: response.data.queue_pending?.length || 0,
        running: response.data.queue_running?.length || 0,
      };
    } catch (error) {
      return { pending: 0, running: 0 };
    }
  }

  /**
   * Helper methods to convert preset values to BRIA node parameters
   */
  private getStepsFromLighting(lighting: any): number {
    // Convert lighting complexity to steps (more complex lighting = more steps)
    const totalLighting = (lighting.key || 0.8) + (lighting.fill || 0.4) + (lighting.rim || 0.6);
    
    if (totalLighting > 2.0) return 35;  // High complexity lighting
    if (totalLighting > 1.5) return 30;  // Medium complexity
    return 25;  // Standard lighting
  }

  private getGuidanceFromLighting(lighting: any): number {
    // Convert lighting intensity to guidance scale
    const keyIntensity = lighting.key || 0.8;
    
    if (keyIntensity > 0.8) return 8;   // Strong guidance for dramatic lighting
    if (keyIntensity > 0.6) return 7;   // Medium guidance
    return 5;  // Standard guidance for soft lighting
  }

  private getMediumFromStyle(mood: string): string {
    // Convert style mood to medium type
    const artStyles = ['artistic', 'creative', 'abstract', 'expressive'];
    const photoStyles = ['luxury', 'professional', 'commercial', 'premium', 'clean', 'minimalist'];
    
    if (artStyles.some(style => mood.toLowerCase().includes(style))) {
      return 'art';
    }
    if (photoStyles.some(style => mood.toLowerCase().includes(style))) {
      return 'photography';
    }
    return 'photography';  // Default to photography
  }

  private getLightingInfluence(lighting: any): number {
    // Convert lighting values to ControlNet influence
    const rimIntensity = lighting.rim || 0.6;
    const backlight = lighting.backlight || 0.2;
    
    // Higher rim/backlight = more dramatic lighting influence
    const dramaticFactor = (rimIntensity + backlight) / 2;
    
    return Math.min(Math.max(dramaticFactor, 0.3), 1.0);  // Clamp between 0.3-1.0
  }

  private prepareImageForBRIA(base64Image: string): string {
    // BRIA nodes expect base64 data without the data URL prefix
    // Remove "data:image/jpeg;base64," or similar prefixes if present
    if (base64Image.includes(',')) {
      return base64Image.split(',')[1];
    }
    return base64Image;
  }

  private saveBase64ToTempFile(base64Image: string): string {
    console.log('💾 [DEBUG] Saving base64 image to temp file');
    
    // Create a temporary filename for the reference image
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(7);
    const filename = `reference_${timestamp}_${randomId}.png`;
    
    // ComfyUI expects images in the input directory
    const inputPath = `D:\\AI\\ComfyUI_windows_portable\\ComfyUI\\input\\${filename}`;
    
    try {
      // Extract base64 data (remove data URL prefix if present)
      const base64Data = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
      console.log('🔍 [DEBUG] Base64 data length after processing:', base64Data.length);
      console.log('📁 [DEBUG] Saving to path:', inputPath);
      
      // Convert base64 to buffer and save to file
      const buffer = Buffer.from(base64Data, 'base64');
      console.log('📦 [DEBUG] Buffer size:', buffer.length, 'bytes');
      
      fs.writeFileSync(inputPath, buffer);
      
      // Verify file was created
      const stats = fs.statSync(inputPath);
      console.log('✅ [DEBUG] File saved successfully:', {
        path: inputPath,
        size: stats.size,
        filename: filename
      });
      
      return filename; // Return just the filename, ComfyUI will look in input directory
    } catch (error) {
      console.error('❌ [DEBUG] Failed to save reference image:', error);
      // Return empty string to indicate no reference image
      return '';
    }
  }

  private buildEnhancedWorkflow(schema: FIBOSchema, enhancedPrompt: string, filenamePrefix: string): any {
    const negativePrompt = schema.negative_prompt || "blurry, low quality, distorted, watermark, text, logo, bad anatomy, deformed, ugly";
    
    return {
      "1": {
        "inputs": {
          "api_key": this.apiKey,
          "prompt": enhancedPrompt,
          "negative_prompt": negativePrompt,
          "aspect_ratio": this.getAspectRatioFromResolution(schema.output.resolution),
          "seed": Math.floor(Math.random() * 2147483647),
          
          // Enhanced parameters
          "steps_num": this.getStepsFromLighting(schema.lighting),
          "prompt_enhancement": 1,
          "text_guidance_scale": this.getGuidanceFromLighting(schema.lighting),
          "medium": this.getMediumFromStyle(schema.composition?.mood || "photography"),
          
          // Advanced lighting control via ControlNet
          "guidance_method_1": "controlnet_recoloring",
          "guidance_method_1_scale": this.getLightingInfluence(schema.lighting),
          
          "content_moderation": 0
        },
        "class_type": "Text2ImageBaseNode"
      },
      "2": {
        "inputs": {
          "images": ["1", 0],
          "filename_prefix": filenamePrefix
        },
        "class_type": "SaveImage"
      }
    };
  }

  private cleanupTempFiles(): void {
    try {
      // Clean up temporary reference images older than 1 hour
      const inputDir = 'D:\\AI\\ComfyUI_windows_portable\\ComfyUI\\input';
      const files = fs.readdirSync(inputDir);
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      
      files.forEach(file => {
        if (file.startsWith('reference_')) {
          const filePath = `${inputDir}\\${file}`;
          const stats = fs.statSync(filePath);
          
          if (stats.mtime.getTime() < oneHourAgo) {
            fs.unlinkSync(filePath);
            console.log(`[ComfyUI] Cleaned up temp file: ${file}`);
          }
        }
      });
    } catch (error) {
      console.warn('[ComfyUI] Cleanup failed:', error);
    }
  }
}
