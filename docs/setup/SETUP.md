# ProductVision Studio - Complete Setup Guide

## 🎯 Prerequisites Installation

### 1. Install Ollama (Gemma 3)

**Windows:**
```powershell
# Download from https://ollama.ai/download
# Or use winget
winget install Ollama.Ollama

# Pull Gemma 3 model
ollama pull gemma3:4b

# Start Ollama server
ollama serve
```

**Mac/Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull gemma3:4b
ollama serve
```

### 2. Install ComfyUI (FIBO)

```bash
# Clone ComfyUI
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI

# Install Python dependencies
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
pip install -r requirements.txt

# Download SD XL Base model
# Visit: https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0
# Download: sd_xl_base_1.0.safetensors
# Place in: ComfyUI/models/checkpoints/

# Start ComfyUI
python main.py
# Access at: http://localhost:8188
```

---

## 🚀 Application Setup

### 1. Install Dependencies

```bash
cd productvision-studio
npm install
```

### 2. Configure Environment

```bash
# Copy example env file
cp .env.local.example .env.local

# Edit .env.local if needed (defaults should work)
NEXT_PUBLIC_COMFYUI_URL=http://localhost:8188
OLLAMA_URL=http://localhost:11434
```

### 3. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## ✅ Verification Checklist

### Before Starting Generation:

1. **Ollama Running**
   ```bash
   curl http://localhost:11434/api/tags
   # Should return list of models including gemma3:4b
   ```

2. **ComfyUI Running**
   ```bash
   curl http://localhost:8188/system_stats
   # Should return system statistics
   ```

3. **App Running**
   - Visit http://localhost:3000
   - Check green "System Ready" indicator in header
   - Both Ollama and ComfyUI should show ✅

---

## 🎮 Usage Flow

1. **Landing Page** (`/`)
   - Overview of features
   - Click "Launch App"

2. **Generate Page** (`/generate`)
   - View 3 demo products
   - Check system status (green = ready)
   - Click "🚀 Generate All 12 Variations"

3. **Watch Progress**
   - Phase 1: Gemma planning schemas (0-33%)
   - Phase 2: Loading FIBO (33-35%)
   - Phase 3: Generating images (35-100%)
   - Live preview grid fills as images complete

4. **View Results**
   - Gallery appears automatically
   - Hover over images for actions
   - Download individual or all images

5. **Admin Dashboard** (`/admin`)
   - View system statistics
   - Check configuration
   - Monitor health status

---

## 🔧 Troubleshooting

### Issue: "Ollama offline"

**Solution:**
```bash
# Check if Ollama is running
ollama list

# Start Ollama
ollama serve

# Verify model is installed
ollama pull gemma3:4b
```

### Issue: "ComfyUI offline"

**Solution:**
```bash
# Navigate to ComfyUI directory
cd ComfyUI

# Start server
python main.py

# Check logs for errors
# Common: Missing model files
```

### Issue: "Out of VRAM"

**Solutions:**
1. Close other GPU applications
2. Use smaller model (SD 1.5 instead of SDXL)
3. Reduce batch size in code
4. Lower resolution in `lib/comfyui.ts`

### Issue: Generation stuck

**Solution:**
```bash
# Check ComfyUI queue
curl http://localhost:8188/queue

# Restart ComfyUI if needed
# Ctrl+C in ComfyUI terminal
python main.py
```

### Issue: Images not displaying

**Solution:**
- Check browser console for CORS errors
- Verify ComfyUI is accessible at localhost:8188
- Check image URLs in network tab

---

## 🎨 Customization

### Add Custom Products

Edit `app/generate/page.tsx`:

```typescript
const DEMO_PRODUCTS: Product[] = [
  {
    id: 'custom-1',
    name: 'Your Product Name',
    description: 'Product description',
    category: 'Category',
    style: 'minimalist', // or 'luxury' or 'casual'
  },
  // Add more products...
];
```

### Modify Camera Angles

Edit `lib/agents.ts`:

```typescript
const CAMERA_ANGLES = ['front', 'three-quarter', 'side', 'top-down'];
// Add or remove angles
```

### Adjust Lighting Setups

Edit `lib/agents.ts`:

```typescript
const LIGHTING_SETUPS = ['soft-studio', 'dramatic-key', 'natural-window'];
// Add or remove lighting setups
```

### Change Colors

Edit `app/generate/page.tsx` or `app/page.tsx`:

```typescript
// Change gradient
className="bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600"
// To your colors
className="bg-gradient-to-br from-red-500 via-pink-500 to-orange-600"
```

---

## 📊 Performance Tips

### For Hackathon Demos:

1. **Pre-generate Images**: Run generation before demo
2. **Use Fallback Mode**: Disable Ollama for faster demos
3. **Reduce Steps**: Lower sampling steps in `lib/comfyui.ts`
4. **Cache Results**: Store generated images locally

### For Production:

1. **Queue System**: Implement Redis for job queue
2. **Database**: Store results in PostgreSQL/MongoDB
3. **CDN**: Upload images to S3/Cloudinary
4. **Scaling**: Run multiple ComfyUI instances

---

## 🐛 Debug Mode

Enable detailed logging:

```typescript
// In lib/ollama.ts, lib/comfyui.ts, lib/agents.ts
console.log('Debug info:', data);
```

Check browser console and terminal for errors.

---

## 📱 Mobile Testing

The UI is responsive, but generation requires desktop setup:
- Mobile: View results only
- Desktop: Full generation capabilities

---

## 🎯 Quick Demo Script

For hackathon presentations:

1. **Show Landing** (10s)
   - "AI product photography generator"
   - "12 images, one click"

2. **Show Products** (15s)
   - "3 demo products"
   - "4 angles × 3 lighting = 12 variations"

3. **Start Generation** (5s)
   - Click mega button
   - Show system status

4. **Explain Process** (30s)
   - "Gemma 3 plans optimal schemas"
   - "FIBO generates HDR images"
   - "Optimized for 6GB VRAM"

5. **Show Results** (30s)
   - Gallery with hover effects
   - Download capabilities
   - Schema details

Total: ~90 seconds

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Note: Ollama and ComfyUI must run separately
# Use cloud GPU instances for production
```

### Docker (Advanced)

```dockerfile
# Dockerfile for Next.js app
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

---

## 📞 Support

- Check README.md for detailed documentation
- Review code comments for implementation details
- Test with demo products first
- Monitor browser console for errors

---

**Ready to generate! 🎨📸**
