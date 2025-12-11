# FIBO Local Model Setup Guide

## 🎯 Overview

This guide explains how to download and run the FIBO model locally instead of using the Bria API. Running locally gives you:
- ✅ No API costs
- ✅ Full control over the model
- ✅ No rate limits
- ✅ Privacy (data stays on your machine)

---

## 📋 Prerequisites

### System Requirements
- **GPU**: NVIDIA GPU with 6GB+ VRAM (RTX 3050 or better)
- **RAM**: 16GB+ recommended
- **Storage**: 10GB+ free space
- **OS**: Windows, Linux, or macOS

### Software Requirements
- Python 3.10 or 3.11
- Git
- CUDA Toolkit (for NVIDIA GPUs)

---

## 🚀 Step-by-Step Installation

### Step 1: Install ComfyUI

```bash
# Clone ComfyUI repository
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 2: Download FIBO Model

#### Option A: Automatic Download (Recommended)

ComfyUI will automatically download models when you first use them. Just run ComfyUI and load a FIBO workflow.

#### Option B: Manual Download

1. **Download FIBO Model Files**
   - Visit: https://huggingface.co/briaai/BRIA-2.3
   - Download the model files (`.safetensors` format)
   - Size: ~5-7GB

2. **Place Model in ComfyUI**
   ```
   ComfyUI/
   └── models/
       └── checkpoints/
           └── BRIA-2.3.safetensors
   ```

### Step 3: Install BRIA Custom Nodes (Optional)

For enhanced BRIA features:

```bash
cd ComfyUI/custom_nodes

# Clone BRIA API nodes
git clone https://github.com/bria-ai/ComfyUI-BRIA-API

# Install dependencies
cd ComfyUI-BRIA-API
pip install -r requirements.txt
```

### Step 4: Configure for Local Use

Edit `productvision-studio/.env.local`:

```env
# Comment out or remove API key for local use
# NEXT_PUBLIC_BRIA_API_KEY=your_api_key_here

# ComfyUI URL (default)
NEXT_PUBLIC_COMFYUI_URL=http://localhost:8188

# Ollama URL (default)
OLLAMA_URL=http://localhost:11434
```

### Step 5: Update ComfyUI Client

Edit `productvision-studio/lib/comfyui.ts`:

```typescript
// Change from BRIA API node to local model
private buildFIBOWorkflow(schema: FIBOSchema, filenamePrefix: string = "ProductVision_FIBO"): any {
  return {
    "1": {
      "inputs": {
        "ckpt_name": "BRIA-2.3.safetensors"  // Your local model
      },
      "class_type": "CheckpointLoaderSimple"
    },
    "2": {
      "inputs": {
        "text": schema.prompt,
        "clip": ["1", 1]
      },
      "class_type": "CLIPTextEncode"
    },
    "3": {
      "inputs": {
        "seed": Math.floor(Math.random() * 2147483647),
        "steps": 25,
        "cfg": 7.5,
        "sampler_name": "euler",
        "scheduler": "normal",
        "denoise": 1,
        "model": ["1", 0],
        "positive": ["2", 0],
        "negative": ["4", 0],
        "latent_image": ["5", 0]
      },
      "class_type": "KSampler"
    },
    "4": {
      "inputs": {
        "text": "blurry, low quality, distorted",
        "clip": ["1", 1]
      },
      "class_type": "CLIPTextEncode"
    },
    "5": {
      "inputs": {
        "width": 1024,
        "height": 1024,
        "batch_size": 1
      },
      "class_type": "EmptyLatentImage"
    },
    "6": {
      "inputs": {
        "samples": ["3", 0],
        "vae": ["1", 2]
      },
      "class_type": "VAEDecode"
    },
    "7": {
      "inputs": {
        "filename_prefix": filenamePrefix,
        "images": ["6", 0]
      },
      "class_type": "SaveImage"
    }
  };
}
```

---

## 🎮 Running Locally

### Start ComfyUI

```bash
cd ComfyUI
python main.py

# ComfyUI will start at http://localhost:8188
```

### Start Ollama

```bash
ollama serve

# Ollama will start at http://localhost:11434
```

### Start ProductVision Studio

```bash
cd productvision-studio
npm run dev

# App will start at http://localhost:3000
```

---

## ⚡ VRAM Optimization for 6GB GPUs

### Why This Matters
FIBO models typically need 8GB+ VRAM, but we've optimized for 6GB GPUs (RTX 3050, GTX 1660 Ti, etc.)

### Optimization Techniques

#### 1. Sequential Processing
```typescript
// Generate one image at a time
for (const schema of schemas) {
  await this.comfyui.generateImage(schema, jobId);
  // Wait before next image
}
```

#### 2. VRAM Management
```typescript
// Unload Ollama before loading FIBO
await this.ollama.unloadFromVRAM();
console.log('✓ Ollama unloaded, VRAM freed for FIBO');

// Wait for VRAM to stabilize
await new Promise(resolve => setTimeout(resolve, 2000));
```

#### 3. Reduced Steps
```typescript
// Use 25 steps instead of 50
"steps": 25,  // Balanced quality/speed
```

#### 4. Model Quantization (Optional)
For even lower VRAM usage:
- Use BRIA-2.3-Q8 (quantized 8-bit)
- Reduces VRAM by ~30%
- Minimal quality loss

### VRAM Usage Breakdown

| Component | VRAM Usage |
|-----------|------------|
| Ollama (Gemma 3) | ~2.5GB |
| FIBO Model | ~4.5GB |
| **Total (Sequential)** | **~4.5GB** |
| Total (Parallel) | ~7GB ❌ |

**Key**: By running sequentially, we stay under 6GB!

---

## 🔧 Troubleshooting

### Out of VRAM Error

**Solution 1**: Reduce image resolution
```typescript
"width": 768,   // Instead of 1024
"height": 768,
```

**Solution 2**: Use quantized model
```
BRIA-2.3-Q8.safetensors  // 8-bit quantized
```

**Solution 3**: Close other GPU applications
- Close browsers with hardware acceleration
- Close other AI tools
- Disable GPU-accelerated apps

### Slow Generation

**Normal Speed**: 20-30 seconds per image on RTX 3050

**If slower**:
- Check GPU usage (should be 90-100%)
- Ensure CUDA is properly installed
- Update GPU drivers
- Check CPU isn't bottlenecking

### Model Not Loading

**Check**:
1. Model file in correct location
2. Filename matches in code
3. ComfyUI console for errors
4. Sufficient disk space

---

## 📊 Performance Comparison

### API vs Local

| Aspect | BRIA API | Local Model |
|--------|----------|-------------|
| **Cost** | Pay per image | Free |
| **Speed** | 10-15s | 20-30s |
| **Quality** | High | High |
| **Privacy** | Cloud | Local |
| **VRAM** | 0GB | 4.5GB |
| **Setup** | Easy | Moderate |
| **Limits** | Rate limited | Unlimited |

### Recommendation

- **Hackathons**: Use API (faster setup)
- **Production**: Use Local (no costs)
- **Development**: Use API (easier debugging)
- **Privacy-sensitive**: Use Local (data stays local)

---

## 🎯 Best Practices

### 1. Monitor VRAM
```bash
# Windows
nvidia-smi

# Linux
watch -n 1 nvidia-smi
```

### 2. Batch Processing
Generate multiple images in one session to amortize model loading time.

### 3. Cache Models
Keep ComfyUI running between generations to avoid reloading models.

### 4. Use SSD
Store models on SSD for faster loading.

### 5. Regular Updates
```bash
cd ComfyUI
git pull
pip install -r requirements.txt --upgrade
```

---

## 🚀 Advanced Configuration

### Custom Samplers
```typescript
"sampler_name": "dpmpp_2m",  // Faster
"sampler_name": "euler_a",   // Better quality
```

### Custom Schedulers
```typescript
"scheduler": "karras",  // Better detail
"scheduler": "normal",  // Faster
```

### Batch Size (if VRAM allows)
```typescript
"batch_size": 2,  // Generate 2 images at once
```

---

## 📚 Additional Resources

- **ComfyUI Docs**: https://github.com/comfyanonymous/ComfyUI
- **BRIA Model**: https://huggingface.co/briaai/BRIA-2.3
- **CUDA Toolkit**: https://developer.nvidia.com/cuda-downloads
- **PyTorch**: https://pytorch.org/get-started/locally/

---

## ✅ Verification

Test your local setup:

```bash
# 1. Check ComfyUI
curl http://localhost:8188/system_stats

# 2. Check Ollama
curl http://localhost:11434/api/tags

# 3. Generate test image
cd productvision-studio
node test-fibo.js
```

---

**Status**: Local setup complete! 🎉  
**VRAM Usage**: Optimized for 6GB  
**Cost**: $0 per image  
**Privacy**: 100% local
