/**
 * Professional Mode Pipeline Debugger
 * This script tests the entire pipeline from user input to image generation
 */

const axios = require('axios');

async function debugProfessionalPipeline() {
  console.log('🔍 DEBUGGING PROFESSIONAL MODE PIPELINE');
  console.log('=' * 50);

  // Test data - simulating user input
  const testData = {
    product: {
      name: 'Car',
      description: 'A black BMW car drifting pose',
      category: 'Automobile',
      style: 'luxury'
    },
    referenceImage: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=', // Minimal test image
    lighting: 'dramatic_backlighting',
    stylePreset: 'artistic',
    colorPalette: ['#000000', '#1e1e1e', '#ff0000'],
    settings: {
      aspectRatio: '1024x1024',
      numImages: 1,
      cameraAngle: '3_4_view',
      lens: '35mm',
      background: 'artistic_blur',
      structureInfluence: 0.75,
      styleConsistency: 0.8,
      negativePrompt: 'blurry, low quality, distorted'
    }
  };

  try {
    console.log('📤 Step 1: Testing Schema Preview Generation');
    console.log('Sending request to /api/generate/preview-schema...');
    
    const previewResponse = await axios.post('http://localhost:3000/api/generate/preview-schema', testData);
    
    if (previewResponse.data.success) {
      console.log('✅ Schema preview generated successfully');
      console.log('📋 Generated Schema:', JSON.stringify(previewResponse.data.schema, null, 2));
      console.log('📝 System Prompt Length:', previewResponse.data.systemPrompt?.length || 0);
      console.log('📝 Ollama Response Length:', previewResponse.data.ollamaResponse?.length || 0);
      
      // Validate schema completeness
      const schema = previewResponse.data.schema;
      console.log('\n🔍 Schema Validation:');
      console.log('- Has prompt:', !!schema.prompt);
      console.log('- Has camera:', !!schema.camera);
      console.log('- Has lighting:', !!schema.lighting);
      console.log('- Has composition:', !!schema.composition);
      console.log('- Has output:', !!schema.output);
      console.log('- Structure influence:', schema.structure_influence);
      
      // Check if product name is in prompt
      const hasProductName = schema.prompt?.toLowerCase().includes(testData.product.name.toLowerCase());
      console.log('- Product name in prompt:', hasProductName);
      
      if (!hasProductName) {
        console.log('⚠️ WARNING: Product name missing from generated prompt!');
      }
      
      console.log('\n📤 Step 2: Testing Professional Image Generation');
      
      // Simulate user approval and send to professional generation
      const generationData = {
        ...testData,
        mode: 'professional',
        approvedSchema: schema
      };
      
      console.log('Sending request to /api/generate/professional...');
      
      const generationResponse = await axios.post('http://localhost:3000/api/generate/professional', generationData);
      
      if (generationResponse.data.jobId) {
        console.log('✅ Professional generation started');
        console.log('🎯 Job ID:', generationResponse.data.jobId);
        
        // Monitor job progress
        console.log('\n📊 Monitoring job progress...');
        await monitorJob(generationResponse.data.jobId);
      } else {
        console.log('❌ Failed to start professional generation');
        console.log('Response:', generationResponse.data);
      }
      
    } else {
      console.log('❌ Schema preview generation failed');
      console.log('Error:', previewResponse.data.error);
    }
    
  } catch (error) {
    console.error('❌ Pipeline test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

async function monitorJob(jobId) {
  const maxAttempts = 30; // 5 minutes max
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await axios.get(`http://localhost:3000/api/jobs/${jobId}`);
      const job = response.data;
      
      console.log(`📊 Progress: ${job.progress}% - ${job.currentPhase || job.status}`);
      
      if (job.status === 'complete') {
        console.log('✅ Job completed successfully!');
        console.log('🖼️ Generated images:', job.images.length);
        if (job.images.length > 0) {
          console.log('🔗 First image URL:', job.images[0].imageUrl);
        }
        break;
      } else if (job.status === 'error') {
        console.log('❌ Job failed with error');
        break;
      }
      
      // Wait 10 seconds before next check
      await new Promise(resolve => setTimeout(resolve, 10000));
      
    } catch (error) {
      console.error('❌ Failed to check job status:', error.message);
      break;
    }
  }
}

// Run the debug test
debugProfessionalPipeline().catch(console.error);