# ProductVision Studio - Complete User Guide

## 🎯 Generation Modes Overview

ProductVision Studio offers **4 distinct generation modes** for different needs:

### 1. **Demo Mode** - Full Capability Showcase
- **Location**: `/generate`
- **Purpose**: Demonstrate complete system capability
- **Output**: 36 professional images (3 products × 12 variations)
- **Time**: 8-12 minutes
- **Best For**: Full capability demonstrations, portfolio building

### 2. **Simple Mode** - Quick Custom Generation
- **Location**: `/custom-generate` (default tab)
- **Purpose**: Fast custom product generation
- **Output**: 1-12 images with custom descriptions
- **Time**: 1-6 minutes
- **Best For**: Quick product shots, testing ideas

### 3. **Professional Mode** - Advanced Control
- **Location**: `/custom-generate` → Professional tab
- **Purpose**: Professional workflow with full control
- **Output**: 1-12 images with reference matching
- **Time**: 2-8 minutes
- **Best For**: Brand consistency, professional projects

### 4. **Admin Demo** - Judge Evaluation
- **Location**: `/admin` (password: `fibo2025`)
- **Purpose**: Quick demonstration for judges/evaluators
- **Output**: 3 images (1 per random product)
- **Time**: 1-2 minutes
- **Best For**: Quick capability showcase, judge evaluation

---

## 🏠 **Home Page** (`localhost:3000`)

### **Navigation Bar**
- **Home**: Return to landing page
- **Generate**: Demo mode (36 images)
- **Custom**: Simple & Professional modes
- **History**: View all generated batches
- **Admin**: Judge demo and system status

### **Main Actions**
- **"Start Generating"**: Go to demo mode
- **"Custom Generate"**: Go to custom modes
- **Feature cards**: Learn about capabilities

---

## 🎯 **Demo Mode** (`localhost:3000/generate`)

### **Products**
- **Premium Leather Watch** (Minimalist Luxury)
- **Organic Green Tea** (Casual Food & Beverage)  
- **Designer Sunglasses** (Luxury Fashion)

### **Generation Process**
1. Click **"🚀 Generate All 12 Variations"**
2. Watch 3-phase progress:
   - **Phase 1**: Gemma 3:4b planning (0-30%)
   - **Phase 2**: VRAM management (30-35%)
   - **Phase 3**: BRIA FIBO generation (35-100%)
3. Real-time updates:
   - Progress bar with percentage
   - Live image counter (0/36 → 36/36)
   - ETA calculations
   - Preview grid with generated images

### **Results**
- **Preview Gallery**: Appears during generation
- **"View Full Results"**: Large green button when complete
- **Download Options**: Individual or batch ZIP

---

## ⚡ **Simple Mode** (`localhost:3000/custom-generate`)

### **Workflow**
1. **Product Description**: Enter any product description
2. **Image Count**: Select 1-12 images (slider)
3. **Aspect Ratio**: Choose from 1:1, 4:3, 16:9, 3:4, 9:16
4. **Style Tags**: Optional style enhancement
5. **Preview Schema**: Click "Preview & Generate"
6. **Review AI Schema**: See Gemma 3:4b generated prompt
7. **Edit (Optional)**: Modify the schema if desired
8. **Generate**: Approve and start generation

### **Schema Preview Features**
- **System Prompt**: See how AI was instructed
- **Generated Schema**: Review AI-created FIBO parameters
- **Edit Capability**: Modify prompts before generation
- **Regenerate**: Get new AI schema if not satisfied

### **Example Workflow**
```
"Premium leather wallet with brass clasp"
→ 4 images, 1:1 ratio, Luxury + Vintage tags
→ Preview AI schema
→ Edit if needed
→ Generate
```

---

## 🎨 **Professional Mode** (`localhost:3000/custom-generate` → Professional)

### **Advanced Features**
- **Reference Image Upload**: Style matching capability
- **Professional Presets**: Lighting and style libraries
- **Color Palette Selection**: Brand color consistency
- **Advanced Settings**: Camera angles, lens, composition
- **Schema Preview**: Full AI transparency and editing

### **Workflow**
1. **Product Details**: Name, description, category, style
2. **Reference Image**: Upload for style matching (optional)
3. **Lighting Preset**: Choose from professional options
4. **Style Preset**: Select aesthetic direction
5. **Color Palette**: Define brand colors
6. **Advanced Settings**: 
   - Number of images (1-12)
   - Aspect ratio
   - Camera angle preference
   - Lens type
7. **Preview Schema**: Review AI-generated parameters
8. **Generate**: Create professional images

### **Professional Presets**
- **Lighting**: Soft Studio, Dramatic Key, Natural Window, etc.
- **Style**: Luxury, Minimalist, Artistic, Modern, etc.
- **Colors**: Predefined palettes or custom selection

---

## 👨‍⚖️ **Admin Demo** (`localhost:3000/admin`)

### **Access**
- **Password**: `fibo2025`
- **Purpose**: Quick judge demonstration

### **Features**
- **System Status**: Real-time Ollama/ComfyUI monitoring
- **Quick Demo**: 3 random products, 1 image each
- **Live Progress**: Real-time generation tracking
- **Results Preview**: Immediate image display

### **Workflow**
1. Login with password
2. Verify system status (green checkmarks)
3. Click "Generate Judge Demo (3 Images)"
4. Watch real-time progress (1-2 minutes)
5. View generated images immediately

---

## 📊 **Results Page** (`localhost:3000/results/[jobId]`)

### **Gallery Features**
- **Masonry Grid**: Responsive image layout
- **Hover Effects**: Metadata and download options
- **Fullscreen Modal**: Click any image for detailed view
- **Image Information**: Product name, camera angle, lighting

### **Actions Available**
- **Individual Download**: Hover → Download button
- **Batch Download**: "Download ZIP" for all images
- **Share Results**: Copy page URL
- **Back Navigation**: Return to generation page
- **History Access**: View all batches

### **Image Details**
Each image shows:
- Product name
- Camera angle (front, three-quarter, side, top-down)
- Lighting setup (soft-studio, dramatic-key, natural-window)
- Generation timestamp

---

## 📜 **History Page** (`localhost:3000/history`)

### **Batch Management**
- **Grid View**: All generation batches
- **Status Indicators**: Complete, Generating, Error
- **Preview Thumbnails**: First 8 images from each batch
- **Batch Information**:
  - Job ID and timestamp
  - Image count and status
  - Generation mode
  - Progress (for active jobs)

### **Actions**
- **View Results**: Go to full gallery
- **Generate New**: Start new generation
- **Recover Jobs**: Fix missing images
- **Filter/Sort**: Organize batches

### **Job Recovery**
If images are missing:
1. Click "Recover Jobs" button
2. System scans ComfyUI output folder
3. Automatically updates job data
4. Missing images are restored

---

## 🔄 **Real-Time Progress System**

### **Progress Tracking**
- **Live Updates**: Every 2 seconds
- **Image Counters**: Real-time count (e.g., 5/12, 23/36)
- **Progress Bars**: Accurate percentage completion
- **Phase Indicators**: Current generation phase
- **ETA Calculations**: Based on actual performance

### **Auto-Recovery Features**
- **Job Status Correction**: Fixes stuck jobs automatically
- **Image Detection**: Finds generated images even if job fails
- **Race Condition Prevention**: Handles timing issues
- **Graceful Error Handling**: Clear error messages

---

## 🎨 **UI/UX Features**

### **Design System**
- **Glassmorphism**: Modern, premium aesthetic
- **Framer Motion**: Smooth animations
- **Responsive Design**: Works on all devices
- **Accessibility**: Keyboard navigation, screen readers

### **Performance Optimization**
- **Adaptive Rendering**: Adjusts for device capability
- **Reduced Motion**: Respects accessibility preferences
- **Efficient Updates**: Optimized re-rendering
- **Memory Management**: Prevents memory leaks

---

## 🔧 **System Requirements & Setup**

### **Prerequisites**
- **Ollama**: Gemma 3:4b model
- **ComfyUI**: With BRIA API nodes
- **BRIA API Key**: For FIBO access
- **6GB+ VRAM**: For optimal performance

### **System Status Indicators**
- **Green Checkmarks**: All systems operational
- **Red X**: Service offline
- **Yellow Warning**: Partial functionality

### **Troubleshooting**
- **Progress Stuck**: Auto-recovery system activates
- **Images Missing**: Use "Recover Jobs" feature
- **System Offline**: Check service status indicators

## 🎨 Navigation Flow

```
Home Page
├── Launch App → Generate Page
└── History → History Page

Generate Page
├── History → History Page
├── Generate → Creates Job → Shows Preview
└── View Results → Results Page

Results Page
├── Back → Generate Page
├── History → History Page
└── Regenerate → Generate Page

History Page
├── Generate New → Generate Page
└── View Results → Results Page (specific batch)
```

## 📊 Features Overview

### Image Generation
- **12 variations per batch**: 4 camera angles × 3 lighting setups
- **Products**: Watch, Tea, Sunglasses
- **Quality**: 1024×1024 HDR images
- **Time**: ~8-10 minutes per batch (36 images)

### Camera Angles
1. **Front**: Straight-on product view
2. **Three-Quarter**: 45° angle view
3. **Side**: Profile view
4. **Top-Down**: Overhead view

### Lighting Setups
1. **Soft Studio**: Even, diffused lighting
2. **Dramatic Key**: High-contrast lighting
3. **Natural Window**: Soft natural light

### Image Metadata
Each image includes:
- Product name
- Camera angle
- Lighting setup
- Lens type (50mm)
- Resolution (1024×1024)
- HDR status

## 🔧 System Requirements

### Before Generating
Ensure both services are running:

1. **Ollama** (Gemma 3 AI)
   ```bash
   ollama serve
   ```
   - Status: Green checkmark in header

2. **ComfyUI** (FIBO Image Generation)
   ```bash
   cd C:ComfyUI_windows_portable\ComfyUI
   python main.py
   ```
   - Status: Green checkmark in header

### System Status Indicator
- ✅ **Green**: "System Ready" - Both services online
- ⚠️ **Yellow**: One or both services offline

## 💡 Tips & Tricks

### Viewing Images
1. **Quick Preview**: View on generate page after completion
2. **Full Gallery**: Click "View Full Results Gallery" for better experience
3. **Fullscreen**: Click any image in results page for modal view
4. **Download**: Hover over image → Click "Download PNG" or "HDR"

### Managing Batches
1. **History Page**: See all generations at once
2. **Batch Cards**: Show preview, status, and date
3. **Quick Access**: Click "View Results" on any batch
4. **In-Progress**: See live progress bars for generating batches

### Sharing Results
1. **Share Button**: Native share on mobile, copy link on desktop
2. **Direct Link**: Copy URL from browser (e.g., `/results/job_123...`)
3. **Download ZIP**: Get all images in one file (coming soon)

## 🎯 Common Workflows

### First Time User
1. Home → Launch App
2. Check system status (green checkmarks)
3. Click "Generate All 12 Variations"
4. Wait for completion (~8-10 min)
5. Click "View Full Results Gallery"
6. Explore images, download favorites

### Returning User
1. Home → History
2. Browse past generations
3. Click "View Results" on any batch
4. Or click "Generate New" for fresh batch

### Power User
1. Generate → Start new batch
2. While generating, open History in new tab
3. Review past batches
4. Return to see new batch complete
5. Compare results across batches

## 🚨 Troubleshooting

### "System Offline" Warning
- Check Ollama is running: `ollama serve`
- Check ComfyUI is running: `python main.py`
- Refresh page to re-check status

### Images Not Loading
- Images are served from: `C:ComfyUI_windows_portable\ComfyUI\output`
- Check ComfyUI output folder has images
- Run recovery script: `node recover-job.js`

### Job Not Found (404)
- Job may not be in storage
- Check `.jobs/jobs.json` exists
- Run recovery script to rebuild job data

### Slow Generation
- Normal: ~20-30 seconds per image
- Total: ~8-10 minutes for 36 images
- Sequential processing for 6GB VRAM optimization

## 📁 File Locations

- **Jobs Storage**: `productvision-studio/.jobs/jobs.json`
- **Generated Images**: `C:ComfyUI_windows_portable\ComfyUI\output`
- **Recovery Script**: `productvision-studio/recover-job.js`
- **Scan Script**: `productvision-studio/scan-images.js`

## 🎉 Enjoy!

ProductVision Studio makes professional product photography accessible with AI. Generate, view, download, and share beautiful product images in minutes!
