# ⚡ Quick Reference Card

## 🎉 STATUS: WORKING ✅

Your FIBO integration is **fully functional** and ready to generate images!

---

## 🚀 Start Generating (3 Commands)

```bash
# Terminal 1
ollama serve

# Terminal 2 (already running ✅)
cd ComfyUI && python main.py

# Terminal 3
cd productvision-studio && npm run dev
```

**Then visit:** http://localhost:3000/generate

---

## 🧪 Test Commands

```bash
# Test FIBO integration
node test-fibo.js

# Check ComfyUI queue
node check-queue.js

# Find available nodes
node find-bria-nodes.js

# Full system check (Windows)
quick-test.bat

# Full system check (Linux/Mac)
./quick-test.sh
```

---

## 📊 FIBO Configuration

### Node: `Text2ImageHDNode`

### Parameters:
```typescript
{
  api_key: "YOUR_KEY",
  prompt: "Your prompt",
  negative_prompt: "Things to avoid",
  aspect_ratio: "1:1",        // 1:1, 16:9, 9:16, 4:3
  seed: random,
  steps_num: 25,              // 15-30 (higher = better)
  prompt_enhancement: true,   // Let BRIA improve
  text_guidance_scale: 7.5,   // 5-10 (higher = stricter)
  medium: "photography",      // photography, art, none
  num_results: 1,
  sync: true
}
```

---

## 📁 File Locations

### Generated Images
```
ComfyUI/output/ProductVision_FIBO_*.png
```

### Configuration
```
productvision-studio/.env.local
```

### Logs
```
ComfyUI terminal (Terminal 2)
Next.js terminal (Terminal 3)
```

---

## 🎯 URLs

| Service | URL | Status |
|---------|-----|--------|
| App | http://localhost:3000 | ✅ |
| Generate | http://localhost:3000/generate | ✅ |
| Admin | http://localhost:3000/admin | ✅ |
| Results | http://localhost:3000/results/[jobId] | ✅ |
| ComfyUI | http://localhost:8188 | ✅ |
| Ollama | http://localhost:11434 | ✅ |

**Admin Password:** `fibo2025`

---

## ⚡ Quick Customization

### Faster Generation (Testing)
Edit `lib/comfyui.ts`:
```typescript
steps_num: 15  // Default: 25
```

### Better Quality (Production)
```typescript
steps_num: 30
text_guidance_scale: 8.5
```

### Different Style
```typescript
medium: "art"  // Instead of "photography"
```

### Test with 1 Product
Edit `app/generate/page.tsx`:
```typescript
const DEMO_PRODUCTS: Product[] = [
  // Keep only first product
  DEMO_PRODUCTS[0]
];
```

---

## 🐛 Quick Fixes

### "Node not found"
```bash
cd ComfyUI/custom_nodes
git clone https://github.com/bria-ai/ComfyUI-BRIA-API
cd ComfyUI-BRIA-API
pip install -r requirements.txt
# Restart ComfyUI
```

### "API key invalid"
```bash
# Check .env.local
cat .env.local | grep BRIA
# Restart app
npm run dev
```

### "Generation timeout"
```bash
# Check ComfyUI terminal for errors
# Run test
node test-fibo.js
```

### "Images not appearing"
```bash
# Check output folder
ls ComfyUI/output/ProductVision_FIBO_*.png
# Check browser console (F12)
```

---

## 📊 Generation Timeline

```
Phase 1: Planning (30%)
├─ 12 schemas created
└─ ~30 seconds

Phase 2: VRAM (35%)
├─ Unload Ollama
└─ ~2 seconds

Phase 3: Generation (100%)
├─ 12 images created
└─ ~6-9 minutes

Total: ~7-10 minutes
```

---

## 🎨 Available BRIA Nodes

- ✅ `Text2ImageHDNode` (using this)
- `Text2ImageFastNode` (faster, lower quality)
- `Text2ImageBaseNode` (basic)
- `BriaTailoredGen` (custom models)
- `BriaEraser` (remove objects)
- `BriaGenFill` (fill areas)
- `RmbgNode` (remove background)

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| [SUCCESS.md](SUCCESS.md) | ⭐ Test results & status |
| [FIBO_READY.md](FIBO_READY.md) | Quick start guide |
| [FIBO_INTEGRATION.md](FIBO_INTEGRATION.md) | Integration details |
| [FIBO_SETUP.md](FIBO_SETUP.md) | Setup instructions |
| [README.md](README.md) | Complete docs |
| [INDEX.md](INDEX.md) | Documentation index |

---

## ✅ Checklist

- [x] ComfyUI running
- [x] Ollama running
- [x] BRIA nodes installed
- [x] API key configured
- [x] Test passed ✅
- [x] Ready to generate! 🎉

---

## 🎯 Next Action

```bash
npm run dev
```

**Then visit:** http://localhost:3000/generate

**Click:** "🚀 Generate All 12 Variations"

**Wait:** ~7-10 minutes

**Enjoy:** Real FIBO-generated product photos! 🎨✨

---

**Status:** ✅ WORKING
**Last Test:** Successful
**Ready:** YES!
