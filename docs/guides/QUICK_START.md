# ProductVision Studio - Quick Start

## 🚀 Choose Your Experience

### ⚡ **Fastest Demo** (2 minutes) - Admin Mode
1. Open `http://localhost:3000/admin`
2. Login: `fibo2025`
3. Click **"Generate Judge Demo (3 Images)"**
4. Watch real-time progress
5. See 3 professional images generated

### 🎯 **Simple Custom** (3 minutes)
1. Open `http://localhost:3000/custom-generate`
2. Enter any product description
3. Select 1-2 images
4. Click **"Preview & Generate"**
5. Review AI schema → Generate

### 🎨 **Professional Mode** (5 minutes)
1. Navigate to `/custom-generate` → Professional Mode
2. Upload reference image
3. Configure presets and settings
4. Preview and edit AI schema
5. Generate with full control

### 🏆 **Full Capability** (10 minutes)
1. Open `http://localhost:3000/generate`
2. Click **"Generate All 12 Variations"**
3. Watch 36-image generation
4. See complete professional workflow

---

## 🛠️ Setup (One-Time)

### Step 1: Start Services (2 min)
```bash
# Terminal 1: Start Ollama (Gemma 3:4b)
ollama serve

# Terminal 2: Start ComfyUI (BRIA FIBO)
cd D:\AI\ComfyUI_windows_portable\ComfyUI
python main.py

# Terminal 3: Start ProductVision Studio
cd productvision-studio
npm run dev
```

### Step 2: Verify System (30 sec)
1. Open `http://localhost:3000`
2. Check navigation: **Home | Generate | Custom | History | Admin**
3. Verify green checkmarks (System Ready)
4. All systems operational ✅

## 🎯 Navigation & Features

### **Top Navigation Bar**
- **Home** (`/`) - Landing page with app overview
- **Generate** (`/generate`) - Demo mode (36 images)
- **Custom** (`/custom-generate`) - Simple & Professional modes
- **History** (`/history`) - Job history and recovery
- **Admin** (`/admin`) - Judge demo and system status

### **Generation Modes**
- 🎯 **Demo Mode**: 36 images (3 products × 12 variations)
- ⚡ **Simple Mode**: 1-12 custom images with AI schema preview
- 🎨 **Professional Mode**: Advanced controls + reference images
- 👨‍⚖️ **Admin Demo**: 3 quick images for judges

### **Key Features**
- 🧠 **AI Schema Preview**: Review and edit AI-generated prompts
- 📸 **Reference Images**: Style matching in professional mode
- ⏱️ **Real-Time Progress**: Live image counters and progress bars
- 🔄 **Auto-Recovery**: Automatic job status correction
- 📱 **Responsive Design**: Works on all devices

## 📱 Pages Overview

### Home Page
```
┌─────────────────────────────┐
│ [Logo]    [History] [Launch]│
│                             │
│   AI Product Photography    │
│   Generate 12 HDR images    │
│                             │
│   [🚀 Start Generating]     │
└─────────────────────────────┘
```

### Generate Page
```
┌─────────────────────────────┐
│ [Logo]    [History] [Status]│
│                             │
│   [Watch] [Tea] [Sunglasses]│
│                             │
│   [🚀 Generate All 12]      │
│                             │
│   [Progress: 45%]           │
│   [Preview Grid]            │
│                             │
│   [View Full Results] ⭐    │
└─────────────────────────────┘
```

### History Page
```
┌─────────────────────────────┐
│ [Logo]      [Generate New]  │
│                             │
│   Generation History        │
│                             │
│ ┌─────┬─────┬─────┐         │
│ │Batch│Batch│Batch│         │
│ │ 36  │ 36  │ 36  │         │ 
│ │imgs │imgs │imgs │         │
│ │[View│[View│[View│         │
│ └─────┴─────┴─────┘         │
└─────────────────────────────┘
```

### Results Page
```
┌─────────────────────────────┐
│ [Logo] [Back][History][...] │
│                             │
│   Job #abc123 | ✓ Complete│
│   36 images                 │
│                             │
│ ┌───┬───┬───┬───┐           │
│ │IMG│IMG│IMG│IMG│           │
│ │IMG│IMG│IMG│IMG│           │
│ │IMG│IMG│IMG│IMG│           │
│ └───┴───┴───┴───┘           │
└─────────────────────────────┘
```

## 🔧 Troubleshooting

### System Offline
```bash
# Check Ollama
ollama serve

# Check ComfyUI
cd C:ComfyUI_windows_portable\ComfyUI
python main.py

# Refresh browser
```

### Images Not Loading
```bash
# Run recovery script
cd productvision-studio
node recover-job.js
```

### Job Not Found
```bash
# Check jobs file exists
dir .jobs\jobs.json

# If missing, run recovery
node recover-job.js
```

## 💡 Pro Tips

1. **Keep History Open**: Open History in new tab while generating
2. **Bookmark Results**: Save result URLs for easy access
3. **Use Fullscreen**: Click images for better viewing
4. **Download Favorites**: Hover and click download on best images
5. **Share Links**: Copy result page URL to share with others

## 📊 What to Expect

### Generation Time
- **Planning Phase**: ~2 minutes (Gemma 3)
- **VRAM Management**: ~30 seconds
- **Image Generation**: ~20-30 seconds per image
- **Total**: ~8-10 minutes for 36 images

### Output
- **Images**: 36 total (3 products × 4 angles × 3 lights)
- **Resolution**: 1024×1024 pixels
- **Format**: PNG with HDR
- **Location**: `C:ComfyUI_windows_portable\ComfyUI\output`

### System Status
- ✅ **Green**: Both services online, ready to generate
- ⚠️ **Yellow**: One or both services offline

## 🎯 Common Workflows

### First Time
```
Home → Launch → Generate → Wait → View Results
```

### Quick Check
```
Any Page → History → Browse Batches
```

### New Generation
```
History → Generate New → Generate → View Results
```

### Share Results
```
Results Page → Share Button → Copy Link
```

## 📁 Important Locations

- **App**: `http://localhost:3000`
- **Jobs**: `productvision-studio/.jobs/jobs.json`
- **Images**: `C:ComfyUI_windows_portable\ComfyUI\output`
- **Scripts**: `productvision-studio/*.js`

## 🎉 You're Ready!

That's it! You now know everything you need to use ProductVision Studio effectively.

**Need Help?**
- Check `USER_GUIDE.md` for detailed workflows
- Check `NAVIGATION_MAP.md` for page structure
- Check `CHANGELOG.md` for what's new

**Happy Generating! 🚀**
