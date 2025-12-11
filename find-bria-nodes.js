/**
 * Find BRIA Node Names in ComfyUI
 * This script queries ComfyUI to find the exact node names
 */

const axios = require('axios');

const COMFYUI_URL = 'http://localhost:8188';

async function findBriaNodes() {
  console.log('🔍 Searching for BRIA nodes in ComfyUI...\n');

  try {
    // Get object info which contains all available nodes
    const response = await axios.get(`${COMFYUI_URL}/object_info`);
    const nodes = response.data;

    console.log('📋 Available BRIA-related nodes:\n');

    // Search for BRIA-related nodes
    const briaNodes = [];
    for (const [nodeName, nodeInfo] of Object.entries(nodes)) {
      if (nodeName.toLowerCase().includes('bria') || 
          nodeName.toLowerCase().includes('fibo') ||
          nodeInfo.display_name?.toLowerCase().includes('bria') ||
          nodeInfo.display_name?.toLowerCase().includes('fibo')) {
        briaNodes.push({ name: nodeName, info: nodeInfo });
        console.log(`✅ Found: ${nodeName}`);
        if (nodeInfo.display_name) {
          console.log(`   Display Name: ${nodeInfo.display_name}`);
        }
        if (nodeInfo.description) {
          console.log(`   Description: ${nodeInfo.description}`);
        }
        console.log('');
      }
    }

    if (briaNodes.length === 0) {
      console.log('❌ No BRIA nodes found!\n');
      console.log('💡 Possible reasons:');
      console.log('   1. BRIA nodes not installed');
      console.log('   2. ComfyUI needs restart');
      console.log('   3. Different node name/package\n');
      
      console.log('🔍 Searching for image generation nodes...\n');
      
      // Search for any image generation nodes
      const imageGenNodes = [];
      for (const [nodeName, nodeInfo] of Object.entries(nodes)) {
        if (nodeName.toLowerCase().includes('image') && 
            (nodeName.toLowerCase().includes('gen') || 
             nodeName.toLowerCase().includes('create') ||
             nodeName.toLowerCase().includes('api'))) {
          imageGenNodes.push(nodeName);
        }
      }
      
      if (imageGenNodes.length > 0) {
        console.log('📋 Found these image generation nodes:');
        imageGenNodes.forEach(name => console.log(`   - ${name}`));
        console.log('');
      }
    } else {
      console.log(`\n🎉 Found ${briaNodes.length} BRIA node(s)!\n`);
      console.log('📝 Use this node name in your workflow:');
      briaNodes.forEach(node => {
        console.log(`   "${node.name}"`);
      });
      console.log('');
    }

  } catch (error) {
    console.error('❌ Error connecting to ComfyUI:');
    console.error(`   ${error.message}\n`);
    console.log('💡 Make sure ComfyUI is running on http://localhost:8188');
  }
}

findBriaNodes();
