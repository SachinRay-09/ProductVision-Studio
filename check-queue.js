/**
 * Check ComfyUI Queue Status
 * This helps debug what's happening with image generation
 */

const axios = require('axios');

const COMFYUI_URL = 'http://localhost:8188';

async function checkQueue() {
  console.log('🔍 Checking ComfyUI Queue Status...\n');

  try {
    // Get queue status
    const queueResponse = await axios.get(`${COMFYUI_URL}/queue`);
    const queue = queueResponse.data;

    console.log('📊 Queue Status:');
    console.log(`   Running: ${queue.queue_running?.length || 0}`);
    console.log(`   Pending: ${queue.queue_pending?.length || 0}\n`);

    if (queue.queue_running && queue.queue_running.length > 0) {
      console.log('🔄 Currently Running:');
      queue.queue_running.forEach((item, i) => {
        console.log(`   ${i + 1}. Prompt ID: ${item[0]}`);
      });
      console.log('');
    }

    if (queue.queue_pending && queue.queue_pending.length > 0) {
      console.log('⏳ Pending:');
      queue.queue_pending.forEach((item, i) => {
        console.log(`   ${i + 1}. Prompt ID: ${item[0]}`);
      });
      console.log('');
    }

    // Get history
    const historyResponse = await axios.get(`${COMFYUI_URL}/history`);
    const history = historyResponse.data;
    const historyKeys = Object.keys(history);

    console.log(`📜 Recent History: ${historyKeys.length} items\n`);

    if (historyKeys.length > 0) {
      console.log('🕐 Last 3 generations:');
      historyKeys.slice(0, 3).forEach((promptId, i) => {
        const item = history[promptId];
        console.log(`\n   ${i + 1}. Prompt ID: ${promptId}`);
        console.log(`      Status: ${item.status?.status_str || 'unknown'}`);
        
        if (item.outputs) {
          const outputs = Object.values(item.outputs);
          outputs.forEach(output => {
            if (output.images) {
              console.log(`      Images: ${output.images.length} generated`);
              output.images.forEach(img => {
                console.log(`         - ${img.filename}`);
              });
            }
          });
        }

        if (item.status?.messages) {
          const messages = item.status.messages;
          if (messages.length > 0) {
            console.log(`      Messages:`);
            messages.slice(-3).forEach(msg => {
              console.log(`         - ${JSON.stringify(msg)}`);
            });
          }
        }
      });
    }

    console.log('\n');

  } catch (error) {
    console.error('❌ Error checking queue:');
    console.error(`   ${error.message}\n`);
  }
}

checkQueue();
