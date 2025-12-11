/**
 * FIBO API Test Script
 * 
 * This script tests the FIBO integration with ComfyUI
 * Run: node test-fibo.js
 */

const axios = require('axios');

const COMFYUI_URL = 'http://localhost:8188';
const BRIA_API_KEY = 'eyJ0eXBlIjoiY29tZnkiLCJhcGlLZXkiOiJhMGVhMTIyOGMxNTU0OWY1OGY1ODg3MTBiYTUyNTFiZCJ9';

async function testFIBO() {
  console.log('🧪 Testing FIBO API Integration...\n');

  // Step 1: Check ComfyUI health
  console.log('1️⃣ Checking ComfyUI health...');
  try {
    const health = await axios.get(`${COMFYUI_URL}/system_stats`, { timeout: 5000 });
    console.log('✅ ComfyUI is running\n');
  } catch (error) {
    console.error('❌ ComfyUI is not running. Start it with: python main.py');
    console.error('   Make sure it\'s running on port 8188\n');
    return;
  }

  // Step 2: Test FIBO workflow
  console.log('2️⃣ Testing FIBO workflow with Bria Text2Image HD...');
  const workflow = {
    "1": {
      "inputs": {
        "api_key": BRIA_API_KEY,
        "prompt": "Professional product photography of a luxury watch, studio lighting, white background, 8K, HDR",
        "negative_prompt": "blurry, low quality, distorted, watermark, text, logo",
        "aspect_ratio": "1:1",  // Square image
        "seed": Math.floor(Math.random() * 2147483647),
        "steps_num": 20,  // Faster for testing
        "prompt_enhancement": true,  // Let BRIA enhance the prompt
        "text_guidance_scale": 7.5,  // Standard guidance
        "medium": "photography",  // Photography style
        "num_results": 1,
        "sync": true
      },
      "class_type": "Text2ImageHDNode"  // Bria Text2Image HD
    },
    "2": {
      "inputs": {
        "images": ["1", 0],
        "filename_prefix": "FIBO_Test"
      },
      "class_type": "SaveImage"
    }
  };

  try {
    console.log('📤 Sending workflow to ComfyUI...');
    const response = await axios.post(`${COMFYUI_URL}/prompt`, {
      prompt: workflow,
      client_id: 'test_client'
    });

    const promptId = response.data.prompt_id;
    console.log(`✅ Workflow queued! Prompt ID: ${promptId}\n`);

    // Step 3: Poll for completion
    console.log('3️⃣ Waiting for image generation...');
    console.log('⏳ This may take 30-60 seconds...\n');

    let attempts = 0;
    const maxAttempts = 60;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      attempts++;

      try {
        const history = await axios.get(`${COMFYUI_URL}/history/${promptId}`);
        const data = history.data[promptId];

        if (data && data.outputs) {
          const outputs = Object.values(data.outputs);
          for (const output of outputs) {
            if (output.images && output.images.length > 0) {
              const image = output.images[0];
              console.log('✅ Image generated successfully!\n');
              console.log('📁 Image details:');
              console.log(`   Filename: ${image.filename}`);
              console.log(`   Subfolder: ${image.subfolder || 'output'}`);
              console.log(`   Type: ${image.type}`);
              console.log(`\n🎉 FIBO integration is working!\n`);
              console.log('📂 Check your ComfyUI output folder for the image.');
              return;
            }
          }
        }

        // Show progress
        if (attempts % 5 === 0) {
          console.log(`⏳ Still generating... (${attempts * 2}s elapsed)`);
        }
      } catch (error) {
        // Continue polling
      }
    }

    console.log('⚠️  Timeout: Image generation took too long');
    console.log('   Check ComfyUI terminal for errors\n');

  } catch (error) {
    console.error('❌ Error testing FIBO workflow:');
    
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${JSON.stringify(error.response.data, null, 2)}`);
      
      if (error.response.data.error) {
        console.error('\n💡 Possible issues:');
        console.error('   1. BRIA API nodes not installed in ComfyUI');
        console.error('   2. Invalid API key');
        console.error('   3. Missing dependencies');
        console.error('\n📖 See FIBO_SETUP.md for installation instructions\n');
      }
    } else {
      console.error(`   ${error.message}\n`);
    }
  }
}

// Run test
testFIBO().catch(console.error);
