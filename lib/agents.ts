import { Product, FIBOSchema, GeneratedImage, Job } from './types';
import { OllamaClient } from './ollama';
import { ComfyUIClient } from './comfyui';
import { jobStorage } from './storage';

// Camera angles and lighting setups for 12 variations (4 angles × 3 lighting)
const CAMERA_ANGLES = ['front', 'three-quarter', 'side', 'top-down'];
const LIGHTING_SETUPS = ['soft-studio', 'dramatic-key', 'natural-window'];

export class MultiAgentOrchestrator {
  private ollama: OllamaClient;
  private comfyui: ComfyUIClient;

  constructor() {
    this.ollama = new OllamaClient();
    this.comfyui = new ComfyUIClient();
  }

  async checkHealth() {
    const [ollamaHealthy, comfyuiHealthy] = await Promise.all([
      this.ollama.checkHealth(),
      this.comfyui.checkHealth(),
    ]);

    return {
      ollama: ollamaHealthy,
      comfyui: comfyuiHealthy,
      timestamp: Date.now(),
    };
  }

  async startGeneration(products: Product[]): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const job: Job = {
      id: jobId,
      status: 'queued',
      progress: 0,
      images: [],
      currentPhase: 'Initializing...',
      eta: 480, // 8 minutes estimate
    };

    jobStorage.setJob(jobId, job);

    // Start async generation
    this.generateAllImages(jobId, products).catch(error => {
      console.error('Generation failed:', error);
      const failedJob = jobStorage.getJob(jobId);
      if (failedJob) {
        failedJob.status = 'error';
        failedJob.currentPhase = 'Generation failed';
        jobStorage.setJob(jobId, failedJob);
      }
    });

    return jobId;
  }

  private async generateAllImages(jobId: string, products: Product[]) {
    const job = jobStorage.getJob(jobId);
    if (!job) return;

    const totalImages = products.length * CAMERA_ANGLES.length * LIGHTING_SETUPS.length;
    let completedImages = 0;

    try {
      // Phase 1: Planning with Gemma (uses VRAM)
      job.status = 'planning';
      job.currentPhase = 'Phase 1/3: Gemma 3 planning schemas...';
      
      const schemas: Array<{ product: Product; angle: string; lighting: string; schema: FIBOSchema }> = [];
      
      for (const product of products) {
        for (const angle of CAMERA_ANGLES) {
          for (const lighting of LIGHTING_SETUPS) {
            const schema = await this.ollama.generateFIBOSchema(product, angle, lighting);
            schemas.push({ product, angle, lighting, schema });
            
            completedImages++;
            job.progress = Math.floor((completedImages / totalImages) * 30); // 30% for planning
            job.currentPhase = `Planning schema ${completedImages}/${totalImages}...`;
            jobStorage.setJob(jobId, job);
          }
        }
      }

      // Phase 2: Sequential VRAM Management (CRITICAL for 6GB)
      job.currentPhase = 'Phase 2/3: Sequential VRAM management...';
      job.progress = 32;
      jobStorage.setJob(jobId, job);
      
      // Unload Ollama from VRAM to free memory for ComfyUI
      await this.ollama.unloadFromVRAM();
      console.log('✓ Ollama unloaded, VRAM freed for FIBO');
      
      // Wait for VRAM to stabilize
      await new Promise(resolve => setTimeout(resolve, 2000));
      job.progress = 35;
      jobStorage.setJob(jobId, job);

      // Phase 3: Generating images with FIBO (one at a time for 6GB VRAM)
      job.status = 'generating';
      job.currentPhase = 'Phase 3/3: Generating images with FIBO...';
      jobStorage.setJob(jobId, job);
      
      completedImages = 0;
      const startTime = Date.now();
      
      for (const { product, angle, lighting, schema } of schemas) {
        try {
          const imageStartTime = Date.now();
          
          // Generate image using FIBO
          const imageUrl = await this.comfyui.generateImage(schema, `${jobId}_${completedImages}`);
          
          const imageTime = Math.floor((Date.now() - imageStartTime) / 1000);
          
          const generatedImage: GeneratedImage = {
            id: `img_${completedImages}`,
            productName: product.name,
            cameraAngle: angle,
            lighting: lighting,
            imageUrl: imageUrl,
            hdrUrl: imageUrl, // HDR version (same URL for now)
            fiboSchema: schema,
          };

          job.images.push(generatedImage);
          completedImages++;
          
          // Progress from 35% to 100%
          job.progress = 35 + Math.floor((completedImages / totalImages) * 65);
          job.currentPhase = `Generated ${completedImages}/${totalImages} images (${imageTime}s each)`;
          
          // Update ETA based on actual generation time
          const avgTimePerImage = (Date.now() - startTime) / completedImages / 1000;
          const remainingImages = totalImages - completedImages;
          job.eta = Math.floor(remainingImages * avgTimePerImage);
          
          // Save progress after each image
          jobStorage.setJob(jobId, job);
          
          console.log(`✓ Image ${completedImages}/${totalImages} complete (${imageTime}s)`);
          
        } catch (error) {
          console.error(`Failed to generate image for ${product.name}:`, error);
          // Continue with next image even if one fails
        }
      }

      // Complete
      job.status = 'complete';
      job.progress = 100;
      const totalTime = Math.floor((Date.now() - startTime) / 1000);
      job.currentPhase = `Complete! ${totalImages} images in ${Math.floor(totalTime / 60)}m ${totalTime % 60}s`;
      job.eta = 0;
      jobStorage.setJob(jobId, job);
      
      console.log(`✓ Job ${jobId} complete: ${totalImages} images in ${totalTime}s`);
      
    } catch (error) {
      console.error('Generation failed:', error);
      job.status = 'error';
      job.currentPhase = 'Generation failed. Check logs.';
      jobStorage.setJob(jobId, job);
    }
  }

  async startProfessionalGeneration(professionalData: any): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const numImages = professionalData.settings.numImages;
    
    const job: Job = {
      id: jobId,
      status: 'queued',
      progress: 0,
      images: [],
      currentPhase: 'Initializing professional generation...',
      eta: numImages * 30, // ~30 seconds per image
      mode: 'professional',
      referenceImage: professionalData.referenceImage,
    };

    jobStorage.setJob(jobId, job);
    console.log(`[PROFESSIONAL] Created job ${jobId} with status: ${job.status}`);

    // Start async professional generation
    this.generateProfessionalImages(jobId, professionalData).catch(error => {
      console.error('[PROFESSIONAL] Generation failed:', error);
      console.error('[PROFESSIONAL] Error stack:', error.stack);
      const failedJob = jobStorage.getJob(jobId);
      if (failedJob) {
        failedJob.status = 'error';
        failedJob.currentPhase = `Professional generation failed: ${error.message}`;
        jobStorage.setJob(jobId, failedJob);
        console.log(`[PROFESSIONAL] Updated job ${jobId} to error status`);
      } else {
        console.error(`[PROFESSIONAL] Could not find job ${jobId} to update error status`);
      }
    });

    return jobId;
  }

  async startCustomGeneration(customProduct: any): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const numImages = customProduct.customSettings?.numImages || 4;
    
    const job: Job = {
      id: jobId,
      status: 'queued',
      progress: 0,
      images: [],
      currentPhase: 'Initializing custom generation...',
      eta: numImages * 25, // ~25 seconds per image
    };

    jobStorage.setJob(jobId, job);

    // Start async custom generation
    this.generateCustomImages(jobId, customProduct).catch(error => {
      console.error('Custom generation failed:', error);
      const failedJob = jobStorage.getJob(jobId);
      if (failedJob) {
        failedJob.status = 'error';
        failedJob.currentPhase = 'Generation failed';
        jobStorage.setJob(jobId, failedJob);
      }
    });

    return jobId;
  }

  private async generateCustomImages(jobId: string, customProduct: any) {
    const job = jobStorage.getJob(jobId);
    if (!job) return;

    const numImages = customProduct.customSettings?.numImages || 4;
    const aspectRatio = customProduct.customSettings?.aspectRatio || '1:1';
    const styles = customProduct.customSettings?.styles || [];
    
    let completedImages = 0;

    try {
      // Phase 1: Planning with Gemma (uses VRAM)
      job.status = 'planning';
      job.currentPhase = 'Phase 1/3: Gemma 3 planning custom schemas...';
      jobStorage.setJob(jobId, job);
      
      const schemas: Array<{ schema: FIBOSchema }> = [];
      
      // Generate schemas for each image
      for (let i = 0; i < numImages; i++) {
        // Build enhanced prompt with styles
        const styleText = styles.length > 0 ? `, ${styles.join(', ')} style` : '';
        const enhancedPrompt = `${customProduct.description}${styleText}, professional product photography, high quality, detailed`;
        
        // Create schema using Ollama
        const schema = await this.ollama.generateCustomFIBOSchema(
          enhancedPrompt,
          aspectRatio,
          i
        );
        schemas.push({ schema });
        
        completedImages++;
        job.progress = Math.floor((completedImages / numImages) * 30); // 30% for planning
        job.currentPhase = `Planning schema ${completedImages}/${numImages}...`;
        jobStorage.setJob(jobId, job);
      }

      // Phase 2: Sequential VRAM Management
      job.currentPhase = 'Phase 2/3: Sequential VRAM management...';
      job.progress = 32;
      jobStorage.setJob(jobId, job);
      
      // Unload Ollama from VRAM
      await this.ollama.unloadFromVRAM();
      console.log('✓ Ollama unloaded, VRAM freed for FIBO');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      job.progress = 35;
      jobStorage.setJob(jobId, job);

      // Phase 3: Generating images with FIBO
      job.status = 'generating';
      job.currentPhase = 'Phase 3/3: Generating custom images with FIBO...';
      jobStorage.setJob(jobId, job);
      
      completedImages = 0;
      const startTime = Date.now();
      
      for (const { schema } of schemas) {
        try {
          const imageStartTime = Date.now();
          
          // Generate image using FIBO
          const imageUrl = await this.comfyui.generateImage(schema, `${jobId}_${completedImages}`);
          
          const imageTime = Math.floor((Date.now() - imageStartTime) / 1000);
          
          const generatedImage: GeneratedImage = {
            id: `img_${completedImages}`,
            productName: customProduct.name,
            cameraAngle: 'custom',
            lighting: 'custom',
            imageUrl: imageUrl,
            hdrUrl: imageUrl,
            fiboSchema: schema,
          };

          job.images.push(generatedImage);
          completedImages++;
          
          job.progress = 35 + Math.floor((completedImages / numImages) * 65);
          job.currentPhase = `Generated ${completedImages}/${numImages} images (${imageTime}s each)`;
          
          const avgTimePerImage = (Date.now() - startTime) / completedImages / 1000;
          const remainingImages = numImages - completedImages;
          job.eta = Math.floor(remainingImages * avgTimePerImage);
          
          jobStorage.setJob(jobId, job);
          
          console.log(`✓ Custom image ${completedImages}/${numImages} complete (${imageTime}s)`);
          
        } catch (error) {
          console.error(`Failed to generate custom image:`, error);
        }
      }

      // Complete
      job.status = 'complete';
      job.progress = 100;
      const totalTime = Math.floor((Date.now() - startTime) / 1000);
      job.currentPhase = `Complete! ${numImages} custom images in ${Math.floor(totalTime / 60)}m ${totalTime % 60}s`;
      job.eta = 0;
      jobStorage.setJob(jobId, job);
      
      console.log(`✓ Custom job ${jobId} complete: ${numImages} images in ${totalTime}s`);
      
    } catch (error) {
      console.error('Custom generation failed:', error);
      job.status = 'error';
      job.currentPhase = 'Generation failed. Check logs.';
      jobStorage.setJob(jobId, job);
    }
  }

  getJob(jobId: string): Job | undefined {
    return jobStorage.getJob(jobId);
  }

  private async generateProfessionalImages(jobId: string, professionalData: any) {
    console.log(`[PROFESSIONAL] Starting generation for job ${jobId}`);
    const job = jobStorage.getJob(jobId);
    if (!job) {
      console.error(`[PROFESSIONAL] Job ${jobId} not found in storage`);
      return;
    }

    const numImages = professionalData.settings.numImages;
<<<<<<< HEAD
    console.log(`[PROFESSIONAL] Generating ${numImages} images`);
=======
    console.log(`[PROFESSIONAL] Generating ${numImages} images for job ${jobId}`);
>>>>>>> 8df2db9 (Version 1 - Optimized)
    let completedImages = 0;

    try {
      const schemas: Array<{ schema: FIBOSchema }> = [];

      // Check if we have a pre-approved schema from preview
      if (professionalData.approvedSchema) {
        // Use the approved schema for all images (with slight variations)
        job.status = 'planning';
        job.currentPhase = 'Using approved schema for generation...';
        job.progress = 25;
        jobStorage.setJob(jobId, job);

        for (let i = 0; i < numImages; i++) {
          // Use the approved schema with minor variations for each image
          const schema = { ...professionalData.approvedSchema };
          schemas.push({ schema });
        }

        job.progress = 30;
        jobStorage.setJob(jobId, job);
      } else {
        // Phase 1: Professional Planning with Gemma (uses VRAM)
        job.status = 'planning';
        job.currentPhase = 'Phase 1/3: Gemma 3 professional planning...';
        jobStorage.setJob(jobId, job);
        
        // Generate professional schemas for each image
        for (let i = 0; i < numImages; i++) {
          const result = await this.ollama.generateProfessionalSchema(
            professionalData.product,
            professionalData.referenceImage,
            professionalData
          );
          schemas.push({ schema: result.schema });
          
          completedImages++;
          job.progress = Math.floor((completedImages / numImages) * 30); // 30% for planning
          job.currentPhase = `Professional planning ${completedImages}/${numImages}...`;
          jobStorage.setJob(jobId, job);
        }
      }

      // Phase 2: Sequential VRAM Management (only if we used Ollama)
      if (!professionalData.approvedSchema) {
        job.currentPhase = 'Phase 2/3: Sequential VRAM management...';
        job.progress = 32;
        jobStorage.setJob(jobId, job);
        
        // Unload Ollama from VRAM
        await this.ollama.unloadFromVRAM();
        console.log('✓ Ollama unloaded, VRAM freed for professional FIBO');
        
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      job.progress = 35;
      jobStorage.setJob(jobId, job);

      // Phase 3: Professional Image Generation with FIBO
      job.status = 'generating';
      job.currentPhase = 'Phase 3/3: Generating professional images...';
      jobStorage.setJob(jobId, job);
      
      completedImages = 0;
      const startTime = Date.now();
      
<<<<<<< HEAD
=======
      console.log(`[PROFESSIONAL] Starting image generation: ${numImages} images to generate`);
      
>>>>>>> 8df2db9 (Version 1 - Optimized)
      for (const { schema } of schemas) {
        try {
          const imageStartTime = Date.now();
          
          // Generate professional image using FIBO with reference support
          const imageUrl = professionalData.referenceImage
            ? await this.comfyui.generateProfessionalImage(
                schema, 
                professionalData.referenceImage, 
                `${jobId}_professional_${completedImages}`
              )
            : await this.comfyui.generateImage(schema, `${jobId}_professional_${completedImages}`);
          
          const imageTime = Math.floor((Date.now() - imageStartTime) / 1000);
          
          const generatedImage: GeneratedImage = {
            id: `img_${completedImages}`,
            productName: professionalData.product.name,
            cameraAngle: professionalData.settings.cameraAngle,
            lighting: professionalData.lighting,
            imageUrl: imageUrl,
            hdrUrl: imageUrl,
            fiboSchema: schema,
          };

          job.images.push(generatedImage);
          completedImages++;
          
<<<<<<< HEAD
          job.progress = 35 + Math.floor((completedImages / numImages) * 65);
          job.currentPhase = `Professional ${completedImages}/${numImages} images (${imageTime}s each)`;
          
=======
          // Calculate progress from 35% to 100% based on completed images
          const generationProgress = Math.floor((completedImages / numImages) * 65);
          job.progress = 35 + generationProgress;
          job.currentPhase = `Professional ${completedImages}/${numImages} images (${imageTime}s each)`;
          
          console.log(`[PROFESSIONAL] Progress: ${job.progress}% (${completedImages}/${numImages} images)`);
          
          // If this is the last image, ensure we reach 100%
          if (completedImages === numImages) {
            job.progress = 100;
            job.status = 'complete';
            const totalTime = Math.floor((Date.now() - startTime) / 1000);
            job.currentPhase = `Complete! ${numImages} professional images in ${Math.floor(totalTime / 60)}m ${totalTime % 60}s`;
            job.eta = 0;
            console.log(`[PROFESSIONAL] Job ${jobId} marked as complete with 100% progress (${completedImages}/${numImages} images)`);
          }
          
>>>>>>> 8df2db9 (Version 1 - Optimized)
          const avgTimePerImage = (Date.now() - startTime) / completedImages / 1000;
          const remainingImages = numImages - completedImages;
          job.eta = Math.floor(remainingImages * avgTimePerImage);
          
          jobStorage.setJob(jobId, job);
          
          console.log(`✓ Professional image ${completedImages}/${numImages} complete (${imageTime}s)`);
          
        } catch (error) {
          console.error(`Failed to generate professional image:`, error);
        }
      }

<<<<<<< HEAD
      // Complete
=======
      // Complete - ensure we're at 100% regardless of previous calculations
>>>>>>> 8df2db9 (Version 1 - Optimized)
      job.status = 'complete';
      job.progress = 100;
      const totalTime = Math.floor((Date.now() - startTime) / 1000);
      job.currentPhase = `Complete! ${numImages} professional images in ${Math.floor(totalTime / 60)}m ${totalTime % 60}s`;
      job.eta = 0;
      jobStorage.setJob(jobId, job);
      
<<<<<<< HEAD
      console.log(`✓ Professional job ${jobId} complete: ${numImages} images in ${totalTime}s`);
=======
      console.log(`[PROFESSIONAL] ✓ Job ${jobId} complete: ${numImages} images in ${totalTime}s, progress: ${job.progress}%`);
>>>>>>> 8df2db9 (Version 1 - Optimized)
      
    } catch (error) {
      console.error('Professional generation failed:', error);
      job.status = 'error';
      job.currentPhase = 'Professional generation failed. Check logs.';
      jobStorage.setJob(jobId, job);
    }
  }

  async startAdminDemo(products: Product[]): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log(`[ADMIN DEMO] Creating job ${jobId} for products:`, products.map(p => p.name));
    
    const job: Job = {
      id: jobId,
      status: 'queued',
      progress: 0,
      images: [],
      currentPhase: 'Initializing admin demo...',
      eta: 90, // ~1.5 minutes estimate for 3 images
      mode: 'admin-demo',
    };

    jobStorage.setJob(jobId, job);
    console.log(`[ADMIN DEMO] Job ${jobId} created and saved to storage`);

    // Start async admin demo generation (3 images only)
    this.generateAdminDemoImages(jobId, products).catch(error => {
      console.error(`[ADMIN DEMO] Generation failed for job ${jobId}:`, error);
      console.error(`[ADMIN DEMO] Error stack:`, error.stack);
      const failedJob = jobStorage.getJob(jobId);
      if (failedJob) {
        failedJob.status = 'error';
        failedJob.currentPhase = `Admin demo generation failed: ${error.message}`;
        jobStorage.setJob(jobId, failedJob);
        console.log(`[ADMIN DEMO] Updated job ${jobId} to error status`);
      } else {
        console.error(`[ADMIN DEMO] Could not find job ${jobId} to update error status`);
      }
    });

    return jobId;
  }

  private async generateAdminDemoImages(jobId: string, products: Product[]) {
    console.log(`[ADMIN DEMO] Starting generation for job ${jobId}`);
    const job = jobStorage.getJob(jobId);
    if (!job) {
      console.error(`[ADMIN DEMO] Job ${jobId} not found in storage`);
      return;
    }

    const numImages = 3; // One image per product
    let completedImages = 0;

    try {
      console.log(`[ADMIN DEMO] Generating ${numImages} images for products:`, products.map(p => p.name));
      
      // Phase 1: Planning with Gemma (uses VRAM)
      job.status = 'planning';
      job.currentPhase = 'Phase 1/3: Gemma 3 planning admin demo schemas...';
      jobStorage.setJob(jobId, job);
      console.log(`[ADMIN DEMO] Updated job ${jobId} to planning phase`);
      
      const schemas: Array<{ product: Product; schema: FIBOSchema }> = [];
      
      // Generate one schema per product (using front angle + soft-studio lighting)
      for (const product of products) {
        console.log(`[ADMIN DEMO] Generating schema for product: ${product.name}`);
        const schema = await this.ollama.generateFIBOSchema(product, 'front', 'soft-studio');
        schemas.push({ product, schema });
        
        completedImages++;
        job.progress = Math.floor((completedImages / numImages) * 30); // 30% for planning
        job.currentPhase = `Planning schema ${completedImages}/${numImages}...`;
        jobStorage.setJob(jobId, job);
        console.log(`[ADMIN DEMO] Schema ${completedImages}/${numImages} complete for ${product.name}`);
      }

      // Phase 2: Sequential VRAM Management
      job.currentPhase = 'Phase 2/3: Sequential VRAM management...';
      job.progress = 32;
      jobStorage.setJob(jobId, job);
      console.log(`[ADMIN DEMO] Starting VRAM management for job ${jobId}`);
      
      // Unload Ollama from VRAM to free memory for ComfyUI
      await this.ollama.unloadFromVRAM();
      console.log(`[ADMIN DEMO] Ollama unloaded, VRAM freed for admin demo FIBO`);
      
      // Wait for VRAM to stabilize
      await new Promise(resolve => setTimeout(resolve, 2000));
      job.progress = 35;
      jobStorage.setJob(jobId, job);
      console.log(`[ADMIN DEMO] VRAM management complete for job ${jobId}`);

      // Phase 3: Generating images with FIBO (one per product)
      job.status = 'generating';
      job.currentPhase = 'Phase 3/3: Generating admin demo images...';
      jobStorage.setJob(jobId, job);
      console.log(`[ADMIN DEMO] Starting image generation phase for job ${jobId}`);
      
      completedImages = 0;
      const startTime = Date.now();
      
      for (const { product, schema } of schemas) {
        try {
          console.log(`[ADMIN DEMO] Generating image ${completedImages + 1}/${numImages} for ${product.name}`);
          const imageStartTime = Date.now();
          
          // Generate image using FIBO
          const imageUrl = await this.comfyui.generateImage(schema, `${jobId}_admin_${completedImages}`);
          
          const imageTime = Math.floor((Date.now() - imageStartTime) / 1000);
          console.log(`[ADMIN DEMO] Image generated in ${imageTime}s: ${imageUrl}`);
          
          const generatedImage: GeneratedImage = {
            id: `img_${completedImages}`,
            productName: product.name,
            cameraAngle: 'front',
            lighting: 'soft-studio',
            imageUrl: imageUrl,
            hdrUrl: imageUrl,
            fiboSchema: schema,
          };

          job.images.push(generatedImage);
          completedImages++;
          
          // Progress from 35% to 100%
          job.progress = 35 + Math.floor((completedImages / numImages) * 65);
          job.currentPhase = `Admin demo ${completedImages}/${numImages} images (${imageTime}s each)`;
          
          // Update ETA based on actual generation time
          const avgTimePerImage = (Date.now() - startTime) / completedImages / 1000;
          const remainingImages = numImages - completedImages;
          job.eta = Math.floor(remainingImages * avgTimePerImage);
          
          // Save progress after each image
          jobStorage.setJob(jobId, job);
          
          console.log(`[ADMIN DEMO] ✓ Admin demo image ${completedImages}/${numImages} complete (${imageTime}s)`);
          
        } catch (error) {
          console.error(`[ADMIN DEMO] Failed to generate admin demo image for ${product.name}:`, error);
          // Continue with next image even if one fails
        }
      }

      // Complete
      job.status = 'complete';
      job.progress = 100;
      const totalTime = Math.floor((Date.now() - startTime) / 1000);
      job.currentPhase = `Complete! ${numImages} admin demo images in ${Math.floor(totalTime / 60)}m ${totalTime % 60}s`;
      job.eta = 0;
      jobStorage.setJob(jobId, job);
      
      console.log(`[ADMIN DEMO] ✓ Admin demo job ${jobId} complete: ${numImages} images in ${totalTime}s`);
      
    } catch (error) {
      console.error(`[ADMIN DEMO] Admin demo generation failed for job ${jobId}:`, error);
      console.error(`[ADMIN DEMO] Error stack:`, error instanceof Error ? error.stack : 'No stack trace');
      job.status = 'error';
      job.currentPhase = `Admin demo generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      jobStorage.setJob(jobId, job);
    }
  }

  getAllJobs(): Job[] {
    return jobStorage.getAllJobs();
  }
}

// Singleton instance
export const orchestrator = new MultiAgentOrchestrator();
