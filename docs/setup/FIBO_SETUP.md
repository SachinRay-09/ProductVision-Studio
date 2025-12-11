# 🎨 BRIA AI Setup Guide

## Overview

ProductVision Studio uses **BRIA AI** for professional image generation through ComfyUI. The application features 4 generation modes with advanced AI orchestration and real-time progress tracking.

---

## 🔑 API Key Configuration

Your Bria API key is configured in the project:

```env
NEXT_PUBLIC_BRIA_API_KEY=eyJ0eXBlIjoiY29tZnkiLCJhcGlLZXkiOiJhMGVhMTIyOGMxNTU0OWY1OGY1ODg3MTBiYTUyNTFiZCJ9
```

This key is stored in:
- `.env.local` (active configuration)
- `.env.local.example` (template)

## 🎯 Generation Modes

ProductVision Studio offers 4 distinct generation modes:

### 1. **Simple Mode** (`/generate`)
- Quick product photography generation
- 12 variations (4 angles × 3 lighting setups)
- Automated workflow with progress tracking
- Perfect for batch generation

### 2. **Professional Mode** (`/custom-generate`)
- Advanced controls with reference images
- Lighting presets and color palettes
- Structure influence sliders
- JSON schema preview and editing
- Manual approval workflow

### 3. **Custom Mode** (`/custom-generate`)
- Free-form text input
- Custom prompts and descriptions
- Flexible generation parameters
- Schema preview with regeneration

### 4. **Admin Demo** (`/admin`)
- Judge demonstration mode
- Generates 3 random product images
- Real-time terminal output
- Quick testing for hackathon judges

---

## 🛠️ ComfyUI Setup for BRIA AI

### Step 1: Install BRIA AI Nodes in ComfyUI

1. **Navigate to ComfyUI directory:**
   ```bash
   cd ComfyUI/custom_nodes
   ```

2. **Clone the Bria AI nodes:**
   ```bash
   git clone https://github.com/bria-ai/ComfyUI-BRIA-API
   ```

3. **Install dependencies:**
   ```bash
   cd ComfyUI-BRIA-API
   pip install -r requirements.txt
   ```

4. **Restart ComfyUI:**
   ```bash
   cd ../..
   python main.py
   ```

### Step 2: Verify BRIA AI Nodes

1. Open ComfyUI in browser: http://localhost:8188
2. Right-click on canvas → Add Node
3. Look for these BRIA nodes:
   - `Text2ImageHDNode` (basic generation)
   - `Text2ImageBaseNode` (advanced with presets)
   - `BriaTailoredGen` (professional mode)
4. If visible, BRIA AI is ready! ✅

### Step 3: Configure Output Directory

Ensure ComfyUI output directory is accessible:
```
D:\AI\ComfyUI_windows_portable\ComfyUI\output
```

The application automatically scans this directory for generated images.

---

## 🎯 How It Works

### Multi-Agent Architecture

```
User Input (Product/Custom Description)
         ↓
Gemma 3:4b (Planning Agent via Ollama)
    - Generates JSON schemas
    - Camera angles & lighting
    - Professional prompts
    - Retry logic (3 attempts)
         ↓
Schema Preview (Professional Mode)
    - User reviews JSON
    - Edit if needed
    - Regenerate option
    - Manual approval
         ↓
BRIA AI (via ComfyUI)
    - Text2ImageBaseNode (advanced)
    - BriaTailoredGen (professional)
    - Reference image support
    - Preset integration
         ↓
Result Gallery (1024x1024 HDR Images)
```

### Real-Time Progress Tracking

- **Phase 1**: Schema Generation (0-30%)
- **Phase 2**: VRAM Management (30-35%)  
- **Phase 3**: Image Generation (35-100%)
- **Live Updates**: Image count, ETA, status

### BRIA AI Workflow Structure

#### Simple Mode (Text2ImageHDNode)
```typescript
{
  "1": {
    "inputs": {
      "api_key": "YOUR_BRIA_API_KEY",
      "prompt": "Professional product photography...",
      "negative_prompt": "blurry, low quality...",
      "width": 1024,
      "height": 1024
    },
    "class_type": "Text2ImageHDNode"
  }
}
```

#### Professional Mode (Text2ImageBaseNode + BriaTailoredGen)
```typescript
{
  "1": {
    "inputs": {
      "api_key": "YOUR_BRIA_API_KEY",
      "prompt": "Professional product photography...",
      "guidance_scale": 8.0,
      "medium": "photography",
      "style": "professional",
      "image_prompt_scale": 0.7,
      "image_prompt_mode": "style"
    },
    "class_type": "Text2ImageBaseNode"
  },
  "2": {
    "inputs": {
      "image": ["1", 0]
    },
    "class_type": "BriaTailoredGen"
  }
}
```

---

## ⚡ Quick Test

### Test All Generation Modes

1. **Start services:**
   ```bash
   # Terminal 1 - Start Ollama with Gemma 3:4b
   ollama serve
   ollama pull gemma3:4b
   
   # Terminal 2 - Start ComfyUI
   cd ComfyUI && python main.py
   
   # Terminal 3 - Start Next.js app
   cd productvision-studio && npm run dev
   ```

2. **Test Simple Mode:**
   - Navigate to http://localhost:3000/generate
   - Check health status (should be green ✅)
   - Click "🚀 Generate All 12 Variations"
   - Watch real-time progress tracker
   - View results in gallery

3. **Test Professional Mode:**
   - Navigate to http://localhost:3000/custom-generate
   - Toggle to "Professional Mode"
   - Upload reference image (optional)
   - Select lighting preset
   - Choose color palette
   - Review JSON schema preview
   - Approve and generate

4. **Test Admin Demo:**
   - Navigate to http://localhost:3000/admin
   - Password: `fibo2025`
   - Click "Generate Judge Demo Now"
   - Watch terminal output
   - View 3 random generated images

5. **Verify output:**
   - Images appear in galleries
   - Check ComfyUI output: `D:\AI\ComfyUI_windows_portable\ComfyUI\output`
   - Files named: `ProductVision_*.png`

---

## 🎨 BRIA AI Parameters

### Schema Mapping

The app converts Gemma 3:4b schemas to BRIA AI parameters:

| Schema Field | BRIA Parameter | Description |
|--------------|----------------|-------------|
| `prompt` | `prompt` | Main generation prompt |
| `lighting.key` | `guidance_scale` | Controls adherence to prompt (0-20) |
| `lighting.style` | `medium` | Photography medium type |
| `composition.style` | `style` | Visual style (professional, artistic) |
| `camera.angle` | Included in `prompt` | Camera perspective |
| `reference_image` | `image_prompt_image` | Reference image input |
| `structure_influence` | `image_prompt_scale` | Reference influence (0.0-1.0) |

### Example Conversion

**Gemma 3:4b Schema:**
```json
{
  "prompt": "Professional minimalist product photography of Premium Watch",
  "camera": { "angle": "three-quarter", "lens": "50mm" },
  "lighting": { "key": 80, "fill": 40, "rim": 60, "style": "studio" },
  "composition": { "style": "professional", "background": "gradient" },
  "output": { "resolution": "1024x1024", "hdr": true }
}
```

**BRIA AI API Call (Professional Mode):**
```json
{
  "api_key": "YOUR_KEY",
  "prompt": "Professional minimalist product photography of Premium Watch, three-quarter angle, 50mm lens, studio lighting",
  "guidance_scale": 8.0,
  "medium": "photography",
  "style": "professional",
  "image_prompt_scale": 0.7,
  "image_prompt_mode": "style"
}
```

---

## 🚀 Performance Optimization

### Generation Speed

- **Planning (Gemma 3:4b):** ~2-3 seconds per schema
- **BRIA AI Generation:** ~30-45 seconds per image
- **Total (12 images):** ~6-9 minutes
- **Admin Demo (3 images):** ~2-3 minutes
- **Professional Mode:** ~1-2 minutes per image

### Tips for Faster Generation

1. **Reduce inference steps:**
   ```typescript
   num_inference_steps: 20  // Default: 25
   ```

2. **Lower resolution for testing:**
   ```typescript
   width: 512,
   height: 512
   ```

3. **Use batch mode (if API supports):**
   ```typescript
   batch_size: 2  // Generate 2 at once
   ```

---

## 🐛 Troubleshooting

### Issue: "BRIA AI nodes not found"

**Solution:**
```bash
cd ComfyUI/custom_nodes
git clone https://github.com/bria-ai/ComfyUI-BRIA-API
cd ComfyUI-BRIA-API
pip install -r requirements.txt
# Restart ComfyUI
```

### Issue: "Gemma 3:4b model not found"

**Solution:**
```bash
ollama pull gemma3:4b
ollama list  # Verify model is installed
```

### Issue: "API key invalid"

**Solution:**
1. Check `.env.local` has correct key
2. Restart Next.js app: `npm run dev`
3. Verify key format (should be JWT token)

### Issue: "Generation timeout"

**Solution:**
1. Increase timeout in `comfyui.ts`:
   ```typescript
   maxAttempts: 120  // Default: 60 (2 minutes)
   ```
2. Check ComfyUI logs for errors
3. Verify internet connection (API calls external service)

### Issue: "Images not appearing"

**Solution:**
1. Check ComfyUI output folder: `ComfyUI/output/`
2. Verify file permissions
3. Check browser console for errors
4. Try refreshing the page

---

## 📊 API Usage & Limits

### Bria API Limits

- **Free Tier:** Check Bria AI documentation
- **Rate Limits:** May apply based on your plan
- **Image Size:** Up to 1024x1024 recommended
- **Concurrent Requests:** Sequential (one at a time)

### Monitoring Usage

Check ComfyUI terminal for API calls:
```
[BRIA] Generating image...
[BRIA] API call successful
[BRIA] Image saved: ProductVision_FIBO_00001.png
```

---

## 🎯 Advanced Configuration

### Custom FIBO Parameters

Edit `lib/comfyui.ts` to customize:

```typescript
private buildFIBOWorkflow(schema: FIBOSchema): any {
  return {
    "1": {
      "inputs": {
        "api_key": this.apiKey,
        "prompt": schema.prompt,
        "negative_prompt": "your custom negative prompt",
        "width": 1024,
        "height": 1024,
        "num_inference_steps": 30,  // Higher = better quality
        "guidance_scale": 9.0,       // Higher = more prompt adherence
        "seed": -1,                  // -1 = random, or set specific seed
        "scheduler": "DPMSolverMultistep",  // Optional
      },
      "class_type": "BriaAIImageGeneration"
    }
  };
}
```

### Multiple API Keys

For load balancing or different tiers:

```typescript
const API_KEYS = [
  'key1',
  'key2',
  'key3'
];

// Rotate keys
const currentKey = API_KEYS[Math.floor(Math.random() * API_KEYS.length)];
```

---

## 🔄 Alternative: Local Models

If you prefer local generation without API:

### Option 1: Stable Diffusion XL

```typescript
private buildLocalWorkflow(schema: FIBOSchema): any {
  return {
    "1": {
      "inputs": {
        "ckpt_name": "sd_xl_base_1.0.safetensors"
      },
      "class_type": "CheckpointLoaderSimple"
    },
    // ... rest of SD workflow
  };
}
```

### Option 2: FLUX

```typescript
private buildFluxWorkflow(schema: FIBOSchema): any {
  return {
    "1": {
      "inputs": {
        "ckpt_name": "flux1-dev.safetensors"
      },
      "class_type": "CheckpointLoaderSimple"
    },
    // ... FLUX workflow
  };
}
```

---

## 📚 Resources

### Documentation
- [Bria AI Docs](https://bria.ai/docs)
- [ComfyUI BRIA API](https://github.com/bria-ai/ComfyUI-BRIA-API)
- [ComfyUI Wiki](https://github.com/comfyanonymous/ComfyUI/wiki)

### Support
- Bria AI Support: support@bria.ai
- ComfyUI Discord: [Join here](https://discord.gg/comfyui)

---

## ✅ Verification Checklist

Before generating images:

- [ ] ComfyUI running on port 8188
- [ ] Ollama running on port 11434
- [ ] BRIA API nodes installed in ComfyUI
- [ ] API key configured in `.env.local`
- [ ] Next.js app running on port 3000
- [ ] Health status shows green ✅
- [ ] Test generation works

---

## 🎉 You're Ready!

Your ProductVision Studio is now configured to use FIBO API for real image generation!

**Next Steps:**
1. Start all services
2. Open http://localhost:3000/generate
3. Click "Generate All 12 Variations"
4. Watch the magic happen! ✨

---

**Questions?** Check the troubleshooting section or review the main [README.md](README.md)
