# ProductVision Studio - Project Summary

## What It Does
ProductVision Studio is an AI-powered product photography generator that creates professional HDR images automatically. It takes product information and generates 12 high-quality variations (4 camera angles × 3 lighting setups) or custom images based on user prompts.

## How It Works - System Workflow

### Multi-Agent Architecture
```
User Input → Gemma 3 (Planning) → VRAM Management → FIBO (Generation) → Results
```

1. **User Input**: User selects demo products or enters custom prompts
2. **Ollama + Gemma 3**: AI plans optimal camera angles, lighting, and generates JSON schemas
3. **VRAM Management**: Ollama unloads from GPU memory to free space for image generation
4. **ComfyUI + FIBO**: Generates images using BRIA API nodes with the planned schemas
5. **Results**: Images are saved, organized, and displayed in an interactive gallery

### Technical Process
- **Phase 1 (30%)**: Gemma 3 creates 36 FIBO schemas (3 products × 4 angles × 3 lighting)
- **Phase 2 (35%)**: Sequential VRAM management - unload Ollama, wait 2s for memory cleanup
- **Phase 3 (100%)**: FIBO generates images one by one (optimized for 6GB VRAM GPUs)

## File Structure
```
productvision-studio/
├── app/                          # Next.js 14 App Router
│   ├── page.tsx                  # Landing page
│   ├── generate/page.tsx         # Main generation interface
│   ├── custom-generate/page.tsx  # Custom prompt generation
│   ├── results/[jobId]/page.tsx  # Results viewer with gallery
│   ├── history/page.tsx          # Job history management
│   ├── admin/page.tsx            # Admin dashboard
│   └── api/                      # Backend API routes
│       ├── generate/route.ts     # Start generation jobs
│       ├── jobs/[jobId]/route.ts # Job status polling
│       └── health/route.ts       # System health checks
├── components/                   # React components
│   ├── ProductCard.tsx           # Product display cards
│   ├── ImageGallery.tsx          # Results grid with hover effects
│   ├── ProgressTracker.tsx       # Real-time progress with ETA
│   └── ui/                       # shadcn/ui components
├── lib/                          # Core business logic
│   ├── agents.ts                 # Multi-agent orchestrator
│   ├── ollama.ts                 # Gemma 3 client for planning
│   ├── comfyui.ts                # FIBO client for generation
│   ├── types.ts                  # TypeScript interfaces
│   └── storage.ts                # File-based job persistence
└── docs/                         # Comprehensive documentation
```

## Pages & Functionality

### Landing Page (`/`)
- **Look**: Gradient background with glassmorphism design, animated hero section
- **Function**: Marketing page with feature highlights, direct launch to generation
- **Features**: Framer Motion animations, responsive design, call-to-action buttons

### Generate Page (`/generate`)
- **Look**: System status dashboard, product cards, mega generation button
- **Function**: Main interface for demo generation with 3 pre-configured products
- **Features**: 
  - Real-time health checks (Ollama + ComfyUI status)
  - One-click generation of 36 images (3 products × 12 variations each)
  - Live progress tracking with ETA and phase indicators
  - System status bar with troubleshooting instructions

### Custom Generate Page (`/custom-generate`)
- **Look**: Dual-mode interface with Simple and Professional generation options
- **Function**: Generate 1-12 custom images with either simple prompts or advanced professional controls
- **Features**:
  - **Simple Mode**: Quick generation with basic settings (original functionality)
  - **Professional Mode**: Advanced controls with reference image support
  - Reference image upload with drag-and-drop
  - Advanced lighting presets (studio, dramatic, golden hour, etc.)
  - Style library with color palette previews
  - Structure influence and style consistency sliders
  - Negative prompt support for filtering unwanted elements
  - Aspect ratio options with preview
  - Camera angle and lens selection

### Results Page (`/results/[jobId]`)
- **Look**: Professional gallery with grouped images by product
- **Function**: Display generated images with download and sharing options
- **Features**:
  - Grouped layout by product name
  - Hover effects with metadata overlay
  - Individual image download (PNG)
  - Batch ZIP download with all images
  - Fullscreen preview modal with FIBO schema details
  - Share functionality

### History Page (`/history`)
- **Look**: Timeline view of all generation jobs
- **Function**: Manage and browse previous generation batches
- **Features**:
  - Job status tracking (queued, generating, complete, error)
  - Quick access to results
  - Job metadata (date, image count, duration)

### Admin Page (`/admin`)
- **Look**: Dashboard with system metrics and controls
- **Function**: System administration and monitoring
- **Features**:
  - Health monitoring for all services
  - Job queue management
  - System performance metrics

## Key Technologies
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **UI**: shadcn/ui components, Framer Motion animations
- **AI Planning**: Ollama (Gemma 3 2B model)
- **Image Generation**: ComfyUI with BRIA API nodes (FIBO)
- **Storage**: File-based job persistence (`.jobs/jobs.json`)
- **Styling**: Glassmorphism design with gradient backgrounds

## Current Status
The application is production-ready with:
- ✅ Zero TypeScript errors
- ✅ Complete multi-agent workflow
- ✅ VRAM optimization for 6GB GPUs
- ✅ Real-time progress tracking
- ✅ Persistent job storage with auto-recovery
- ✅ Professional UI with animations
- ✅ Comprehensive documentation (15+ files)
- ✅ Error handling and health monitoring
- ✅ Mobile-responsive design
- ✅ **NEW: Professional Mode with reference image support**
- ✅ **NEW: Advanced lighting and style presets**
- ✅ **NEW: Color palette control and structure influence**
- ✅ **NEW: BriaTailoredGen integration for reference-guided generation**

## Performance
- **Generation Time**: 8-10 minutes for 36 images (demo mode)
- **Per Image**: 20-30 seconds (simple), 30-40 seconds (professional with reference)
- **VRAM Usage**: 4.5GB peak (6GB GPU compatible)
- **Image Quality**: 1024×1024 HDR PNG format (multiple aspect ratios in professional mode)

## New Professional Features
- **Reference Image Support**: Upload images to guide generation style and composition
- **Advanced Lighting Presets**: 8 professional lighting setups (studio, dramatic, golden hour, etc.)
- **Style Library**: 8 curated style presets with color palettes
- **Structure Influence Control**: 0-100% slider to control how closely generated images follow reference
- **Style Consistency**: 30-100% slider for consistency across batch generations
- **Color Palette Control**: Custom color selection with preset palettes
- **Advanced Camera Controls**: Multiple angles, lens options, and background types
- **Negative Prompts**: Specify elements to avoid in generated images
- **BriaTailoredGen Integration**: Uses advanced BRIA nodes for reference-guided generation