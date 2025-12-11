# ProductVision Studio - Complete Features

## 🎨 User Interface

### Landing Page (`/`)
- **Hero Section**
  - Animated gradient background (blue → purple → indigo)
  - Large title with Framer Motion animations
  - Feature highlights with icons
  - Call-to-action buttons (Generate, Custom Generate)
  - Preview image showcase
  - Floating particle animations (performance optimized)

- **Feature Cards**
  - Glassmorphism design with backdrop blur
  - Hover animations (scale, shadow, glow)
  - Icon-based visual hierarchy
  - Responsive grid layout (1-3 columns)
  - Award-winning SaaS aesthetics

- **Navigation**
  - Header with logo, Generate, Custom Generate, History, Admin buttons
  - Responsive mobile menu
  - Consistent design across all pages

### Generate Page (`/generate`) ⭐ SIMPLE MODE
- **System Health Monitor**
  - Real-time Ollama status (Gemma 3:4b)
  - Real-time ComfyUI status (BRIA AI)
  - Green/red indicator badges with pulse animations
  - Auto-refresh every 5s
  - Model verification

- **Product Cards**
  - 3 demo products (Watch, Tea, Sunglasses)
  - Category and style badges
  - Camera/lighting stats
  - Hover effects with scale animation and glow
  - Glassmorphism design

- **Mega Generation Button**
  - Large gradient CTA with animations
  - Loading states with rotating icons
  - Disabled when system offline
  - Progress ring integration

- **Progress Tracker**
  - Real-time progress bar (0-100%)
  - Phase indicators (Planning → VRAM → Generating)
  - ETA countdown with live updates
  - Mini preview grid (3×4)
  - Live image count (accurate tracking)
  - Progress ring with percentage

- **Results Gallery**
  - Auto-appears when complete
  - Masonry grid layout
  - Hover overlays with metadata
  - Download buttons
  - "View Full Results Gallery" button

### Custom Generate Page (`/custom-generate`) ⭐ PROFESSIONAL & CUSTOM MODES

#### Professional Mode
- **Reference Image Upload**
  - Drag & drop zone with animations
  - File validation (PNG, JPG, WebP)
  - Preview with remove option
  - Base64 encoding for ComfyUI

- **Advanced Controls**
  - Lighting presets (Studio, Dramatic, Natural)
  - Color palette selector (Warm, Cool, Monochrome, Vibrant)
  - Structure influence slider (0-100%)
  - Advanced settings panel

- **Schema Preview System**
  - JSON schema display with syntax highlighting
  - Side-by-side prompt and response view
  - Edit schema before generation
  - Regenerate schema button
  - Manual approval workflow

#### Custom Mode
- **Free-form Input**
  - Large text area for custom prompts
  - Character count indicator
  - Schema preview and editing
  - Flexible generation parameters

### Results Page (`/results/[jobId]`)
- **Job Header**
  - Job ID display with copy button
  - Completion date and time
  - Total generation time
  - Status badge with animations
  - Image count and mode indicator

- **Masonry Grid**
  - Responsive columns (1-4 based on screen)
  - Aspect-ratio preserved
  - Smooth entrance animations
  - Staggered loading effects

- **Image Tiles**
  - 1024×1024 display with lazy loading
  - Hover overlay with metadata
  - Camera angle + lighting info
  - Download PNG buttons
  - View fullscreen modal

- **Action Buttons**
  - Back to Generate
  - History navigation
  - Share functionality
  - Generate new variations

### History Page (`/history`)
- **Batch Overview**
  - Grid of all generation batches
  - 8 preview thumbnails per batch
  - Status indicators (Complete, Generating, Error)
  - Generation date and time
  - Progress bars for active jobs

- **Navigation**
  - "View Results" for completed batches
  - "Generate New" quick action
  - Filter by status and date
  - Responsive grid (1-3 columns)

### Admin Dashboard (`/admin`) ⭐ JUDGE DEMO MODE
- **Password Protection**
  - Login screen (password: fibo2025)
  - Glassmorphism card with animations
  - Secure access for judges

- **Demo Tab**
  - Large "Generate Judge Demo Now" button
  - Generates 3 random product images (not 36)
  - Live terminal output with color coding
  - Real-time progress tracking
  - Auto-scrolling command display
  - Results gallery with generated images

- **Health Tab**
  - Ollama status card
    - Model name (Gemma 3:4b)
    - Speed (tokens/s)
    - Online/offline badge with pulse
  - ComfyUI status card
    - Endpoint URL
    - BRIA AI model status
    - Ready indicator
  - VRAM Gauge
    - 0-6GB visualization
    - Color-coded (green/yellow/red)
    - Real-time usage monitoring
    - Safe/Warning/Critical zones

- **Jobs Tab**
  - Table view of all jobs
  - Job ID, Status, Progress, Time
  - Color-coded status badges
  - Sortable columns
  - Real-time updates

- **Innovation Tab**
  - 4 feature cards with animations
    - Multi-Agent Workflow
    - JSON Schema Preview
    - Professional Mode Controls
    - Sequential VRAM Management
  - JSON Schema Visualizer
    - Syntax highlighted
    - Last generated schema
    - Collapsible sections
    - Copy to clipboard

---

## 🤖 AI System

### Gemma 3:4b (Ollama) - Planning Agent
**File:** `lib/ollama.ts`

**Capabilities:**
- Generate BRIA AI schemas from product descriptions
- JSON-native output with validation
- Temperature/top_p control for creativity
- Retry logic (3 attempts before fallback)
- Fallback schemas for offline mode
- VRAM unloading for sequential processing
- Custom prompt generation for admin demo

**Schema Generation:**
```typescript
{
  prompt: string,           // Detailed photography prompt
  camera: {
    angle: string,          // Camera position
    lens: string,           // Lens type
    distance: number        // Distance in meters
  },
  lighting: {
    key: number,            // Key light intensity
    fill: number,           // Fill light intensity
    rim: number             // Rim light intensity
  },
  composition: {
    background: string,     // Background description
    palette: string[]       // Color palette
  },
  output: {
    resolution: string,     // Image resolution
    hdr: boolean           // HDR enabled
  }
}
```

**Methods:**
- `checkHealth()` - Verify Ollama is running
- `generateFIBOSchema()` - Create schema for product/angle/lighting
- `generateJSON()` - Generic JSON generation
- `unloadFromVRAM()` - Free VRAM for ComfyUI

### BRIA AI (ComfyUI) - Generation Agent
**File:** `lib/comfyui.ts`

**Capabilities:**
- Generate images from BRIA AI schemas
- Multiple node types (Text2ImageHDNode, Text2ImageBaseNode, BriaTailoredGen)
- Reference image processing (base64 → temp file → LoadImage)
- Preset integration (lighting → guidance_scale, style → medium)
- Sequential VRAM management
- Queue management with polling
- Comprehensive debugging system

**Workflow:**
1. Build ComfyUI workflow from schema and mode
2. Handle reference images (Professional Mode)
3. Apply presets and advanced parameters
4. Queue prompt with unique client ID
5. Poll for completion (2s intervals, 60 attempts)
6. Extract and process generated images
7. Return image URLs with metadata

**Methods:**
- `checkHealth()` - Verify ComfyUI and BRIA nodes
- `generateImage()` - Generate from schema
- `generateSimple()` - Simple mode generation
- `generateProfessional()` - Professional mode with presets
- `processReferenceImage()` - Handle reference image pipeline
- `getQueueStatus()` - Check queue state

### Multi-Agent Orchestrator
**File:** `lib/agents.ts`

**Workflow:**
1. **Phase 1: Planning (0-30%)**
   - Gemma 3:4b generates schemas (12 for simple, 1 for professional/custom)
   - One for each angle/lighting combo (simple mode)
   - Progress updates per schema
   - Retry logic for failed generations

2. **Phase 2: VRAM Management (30-35%)**
   - Unload Ollama from VRAM
   - Free memory for BRIA AI
   - Wait for stabilization

3. **Phase 3: Generation (35-100%)**
   - Sequential image generation
   - One at a time (6GB VRAM limit)
   - Real-time progress with accurate image counting
   - ETA calculation based on actual generation times
   - Comprehensive error handling and recovery

**Features:**
- Multi-mode job management (simple, professional, custom, admin)
- Real-time progress tracking with correct image counts
- ETA calculation based on actual generation times
- Auto-recovery for stuck jobs
- Admin demo mode (3 random images)
- Job persistence across server restarts
- Image scanning and linking from ComfyUI output

---

## 🎯 Camera Angles & Lighting

### Camera Angles (4)
1. **Front** - Straight-on product view
2. **Three-Quarter** - 45° angle for depth
3. **Side** - Profile view
4. **Top-Down** - Overhead flat lay

### Lighting Setups (3)
1. **Soft Studio** - Even, diffused lighting
2. **Dramatic Key** - High-contrast shadows
3. **Natural Window** - Soft directional light

**Total Combinations:** 4 × 3 = 12 images per product

---

## 🔌 API Endpoints

### `POST /api/generate`
Start generation job

**Request:**
```json
{
  "products": [
    {
      "id": "watch-1",
      "name": "Premium Watch",
      "description": "Luxury timepiece",
      "category": "Luxury",
      "style": "minimalist"
    }
  ]
}
```

**Response:**
```json
{
  "jobId": "job_1234567890_abc123",
  "status": "queued"
}
```

### `GET /api/jobs/[jobId]`
Poll job status

**Response:**
```json
{
  "id": "job_1234567890_abc123",
  "status": "generating",
  "progress": 45,
  "images": [...],
  "currentPhase": "Generating image 5/12...",
  "eta": 280
}
```

### `GET /api/health`
Check system health

**Response:**
```json
{
  "ollama": {
    "ready": true,
    "models": ["gemma3:4b"]
  },
  "comfyui": {
    "ready": true,
    "stats": {...}
  },
  "timestamp": 1234567890
}
```

---

## ⚡ Performance Optimizations

### Sequential VRAM Management
- **Problem:** 6GB VRAM limit on RTX 3050
- **Solution:** Unload Ollama before loading FIBO
- **Result:** Smooth generation without OOM errors

### Reduced Sampling Steps
- **Default:** 50 steps
- **Optimized:** 20 steps
- **Impact:** 60% faster generation, minimal quality loss

### Single Image Generation
- **Approach:** One image at a time
- **Benefit:** Predictable VRAM usage
- **Trade-off:** Longer total time, but reliable

### Efficient Polling
- **Interval:** 2 seconds
- **Timeout:** 60 attempts (2 minutes)
- **Fallback:** Error handling with retry

---

## 🎨 Design System

### Colors
- **Primary Gradient:** `from-blue-500 via-purple-500 to-indigo-600`
- **Glassmorphism:** `backdrop-blur-md bg-white/10 border-white/20`
- **Status Colors:**
  - Green: Success, Online, Complete
  - Blue: Info, Processing
  - Purple: Primary actions
  - Yellow: Warning
  - Red: Error, Offline

### Typography
- **Font:** Inter (Google Fonts)
- **Headings:** Bold, 2xl-6xl
- **Body:** Regular, sm-base
- **Mono:** For code, IDs, technical info

### Animations
- **Framer Motion:**
  - fadeIn: opacity 0 → 1
  - slideUp: y 20 → 0
  - scale: 0.9 → 1
- **Hover Effects:**
  - scale-105
  - shadow-xl
  - opacity changes
- **Transitions:**
  - Spring-based
  - Smooth easing
  - Staggered delays

### Components
- **shadcn/ui:** Button, Card, Badge, Input, Progress, Skeleton
- **Custom:** ProductCard, ImageGallery, ProgressTracker
- **Responsive:** Mobile-first, breakpoints at sm/md/lg/xl

---

## 📊 Technical Specifications

### Image Output
- **Resolution:** 1024×1024
- **Format:** PNG
- **HDR:** 16-bit (optional)
- **Quality:** Studio-grade
- **File Size:** ~2-5MB per image

### Generation Time
- **Planning:** ~30 seconds (12 schemas)
- **Per Image:** ~40-45 seconds
- **Total (12 images):** ~8-10 minutes
- **VRAM Switch:** ~2 seconds

### System Requirements
- **GPU:** 6GB+ VRAM (NVIDIA recommended)
- **RAM:** 16GB+
- **Storage:** 10GB+ (for models)
- **Node:** 18+
- **Python:** 3.10+

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

**Note:** Ollama and ComfyUI must run separately (cloud GPU instances)

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

### Environment Variables
```env
NEXT_PUBLIC_COMFYUI_URL=http://localhost:8188
OLLAMA_URL=http://localhost:11434
```

---

## 🎯 Use Cases

### E-commerce
- Product listings
- Multiple angles
- Consistent lighting
- Professional quality

### Marketing
- Social media content
- Ad campaigns
- Brand consistency
- Rapid iteration

### Prototyping
- Concept visualization
- Style exploration
- Client presentations
- A/B testing

### Hackathons
- Quick demos
- Impressive visuals
- Technical showcase
- Judge-ready

---

## 📈 Future Enhancements

### Planned Features
- [ ] User authentication
- [ ] Database storage
- [ ] CDN integration
- [ ] Batch processing
- [ ] Custom products
- [ ] Style transfer
- [ ] Video generation
- [ ] API access

### Scaling
- [ ] Multiple ComfyUI instances
- [ ] Load balancing
- [ ] Redis queue
- [ ] WebSocket updates
- [ ] Caching layer

---

## 🏆 Hackathon Highlights

### Innovation
- Multi-agent AI orchestration
- Sequential VRAM management
- JSON-native control
- Real-time progress tracking

### Technical Excellence
- TypeScript throughout
- Production-ready code
- Error handling
- Performance optimization

### User Experience
- Beautiful UI/UX
- Smooth animations
- Responsive design
- Intuitive workflow

### Documentation
- Comprehensive README
- Setup guides
- API documentation
- Code comments

---

**Built with ❤️ for hackathons and professional product photography**
