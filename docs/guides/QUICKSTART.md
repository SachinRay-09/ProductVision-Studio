# 🚀 Quick Start - ProductVision Studio

## ⚡ 5-Minute Setup

### Step 1: Start Backend Services (2 terminals)

**Terminal 1 - Ollama:**
```bash
ollama serve
```

**Terminal 2 - ComfyUI:**
```bash
cd ComfyUI
python main.py
```

### Step 2: Start App (3rd terminal)

```bash
cd productvision-studio
npm run dev
```

### Step 3: Open Browser

Visit: **http://localhost:3000**

---

## ✅ Verify System Ready

On the `/generate` page, check for:
- ✅ Green "System Ready" indicator
- ✅ Both Ollama and ComfyUI online

---

## 🎮 Generate Images

1. Click **"🚀 Generate All 12 Variations"**
2. Watch progress tracker
3. View results in gallery

---

## 📋 First Time Setup

If you haven't installed Ollama/ComfyUI yet:

### Install Ollama
```bash
# Windows
winget install Ollama.Ollama

# Mac
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Pull model
ollama pull gemma3:4b
```

### Install ComfyUI
```bash
git clone https://github.com/comfyanonymous/ComfyUI
cd ComfyUI
pip install -r requirements.txt

# Download SD XL Base model to:
# ComfyUI/models/checkpoints/sd_xl_base_1.0.safetensors
```

---

## 🎯 Demo Flow

1. **Landing** → Click "Launch App"
2. **Generate** → Click mega button
3. **Wait** → ~8 minutes for 12 images
4. **View** → Gallery appears automatically
5. **Download** → Hover over images

---

## 🐛 Troubleshooting

**"Ollama offline"**
```bash
ollama serve
```

**"ComfyUI offline"**
```bash
cd ComfyUI
python main.py
```

**Build errors**
```bash
npm install
npm run build
```

---

## 📊 System Requirements

- **GPU**: 6GB+ VRAM (NVIDIA recommended)
- **RAM**: 16GB+
- **Storage**: 10GB+ (for models)
- **Node**: 18+
- **Python**: 3.10+

---

**Ready to generate! 🎨**
