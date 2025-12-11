# ProductVision Studio - Navigation Map

## 🗺️ Page Structure

```
┌─────────────────────────────────────────────────────────────┐
│                        HOME PAGE (/)                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Header: [Logo] [History Button] [Launch App Button]   │ │
│  │                                                        │ │
│  │  Hero: "AI Product Photography"                        │ │
│  │  Features: Smart Planning, Professional Quality        │ │
│  │  CTA: "🚀 Start Generating"                           │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                    │                    │
        ┌───────────┘                    └───────────┐
        │                                            │
        ▼                                            ▼
┌──────────────────────┐              ┌──────────────────────┐
│   HISTORY PAGE       │              │   GENERATE PAGE      │
│   (/history)         │              │   (/generate)        │
├──────────────────────┤              ├──────────────────────┤
│ Header:              │              │ Header:              │
│ [Logo] [Generate]    │◄─────────────┤ [Logo] [History]     │
│                      │              │ [System Status]      │
│ Grid of Batches:     │              │                      │
│ ┌────┬────┬────┐     │              │ Product Cards:       │
│ │Img │Img │Img │     │              │ [Watch][Tea][Glass]  │
│ │Img │Img │Img │     │              │                      │
│ │Img │Img │    │     │              │ [Generate Button]    │
│ ├────────────────┤   │              │                      │
│ │ 36 images      │   │              │ [Progress Tracker]   │
│ │ Dec 9, 2024    │   │              │                      │
│ │ [View Results] │───┼──────┐       │ [Preview Gallery]    │
│ └────────────────┘   │      │       │                      │
│                      │      │       │ ┌──────────────────┐ │
│ [More batches...]    │      │       │ │ ✅ COMPLETE!     │ │
└──────────────────────┘      │       │ │                  │ │
                              │       │ │ [View Full       │ │
                              │       │ │  Results Gallery]│ │
                              │       │ └──────────────────┘ │
                              │       └──────────────────────┘
                              │                    │
                              │                    │
                              └────────┬───────────┘
                                       │
                                       ▼
                    ┌──────────────────────────────────┐
                    │      RESULTS PAGE                │
                    │      (/results/[jobId])          │
                    ├──────────────────────────────────┤
                    │ Header:                          │
                    │ [Logo] [Back] [History] [Share]  │
                    │ [Download ZIP] [Regenerate]      │
                    │                                  │
                    │ Job Info:                        │
                    │ Job #abc123 | ✓ Complete       │
                    │ Dec 9, 2024 | 36 images          │
                    │                                  │
                    │ Masonry Grid:                    │
                    │ ┌───┬───┬───┬───┐                │
                    │ │IMG│IMG│IMG│IMG│                │
                    │ ├───┼───┼───┼───┤                │
                    │ │IMG│IMG│IMG│IMG│                │
                    │ ├───┼───┼───┼───┤                │
                    │ │IMG│IMG│IMG│IMG│                │
                    │ └───┴───┴───┴───┘                │
                    │                                  │
                    │ [Click image for fullscreen]     │
                    └──────────────────────────────────┘
```

## 🔄 Navigation Flows

### Flow 1: First Time User
```
Home → Launch App → Generate → Wait → View Results → Results Page
```

### Flow 2: Returning User
```
Home → History → Select Batch → Results Page
```

### Flow 3: Power User
```
Generate → [New Tab] History → Compare Batches → Return to Generate
```

### Flow 4: Quick Generation
```
Any Page → History Button → Generate New → Generate → View Results
```

## 🎯 Key Navigation Elements

### Global Header (All Pages)
```
┌────────────────────────────────────────────────────┐
│ [Logo "ProductVision Studio"]    [Context Buttons] │
└────────────────────────────────────────────────────┘
```

**Context Buttons by Page:**
- **Home**: `[History] [Launch App]`
- **Generate**: `[History] [System Status]`
- **Results**: `[Back] [History] [Share] [Download] [Regenerate]`
- **History**: `[Generate New]`

### Action Buttons

#### Primary Actions (Large, Prominent)
- 🚀 **Generate All 12 Variations** (Generate page)
- 🔗 **View Full Results Gallery** (Generate page, after complete)
- 🎯 **Start Generating** (Home page)

#### Secondary Actions (Medium, Header)
- 📜 **History** (All pages)
- ⬅️ **Back** (Results page)
- 🔄 **Regenerate** (Results page)
- ➕ **Generate New** (History page)

#### Tertiary Actions (Small, Cards)
- 👁️ **View Results** (History page, per batch)
- 📥 **Download** (Results page, per image)
- 👁️ **View** (Results page, per image)

## 📱 Responsive Behavior

### Desktop (1200px+)
```
┌─────────────────────────────────────────────┐
│ Header: [Logo]              [Buttons →→→→] │
│                                             │
│ Content: [Grid: 4 columns]                  │
└─────────────────────────────────────────────┘
```

### Tablet (768px - 1199px)
```
┌──────────────────────────────┐
│ Header: [Logo]    [Buttons→] │
│                              │
│ Content: [Grid: 2-3 columns] │
└──────────────────────────────┘
```

### Mobile (< 768px)
```
┌─────────────────┐
│ Header:         │
│ [Logo]          │
│ [Buttons ↓]     │
│                 │
│ Content:        │
│ [Grid: 1 col]   │
└─────────────────┘
```

## 🎨 Visual Hierarchy

### Level 1: Primary Navigation
- Home → Generate (main workflow)
- Generate → Results (completion flow)

### Level 2: Secondary Navigation
- Any Page → History (discovery)
- History → Results (review)

### Level 3: Tertiary Navigation
- Results → Back (return)
- Results → Regenerate (iterate)
- Results → Share (distribute)

## 🔑 Key User Journeys

### Journey 1: "I want to generate images"
```
1. Land on Home
2. Click "Launch App"
3. See products and system status
4. Click "Generate All 12 Variations"
5. Watch progress
6. Click "View Full Results Gallery"
7. Explore images in fullscreen
```

### Journey 2: "I want to see my past work"
```
1. Click "History" from any page
2. Browse batch cards
3. Click "View Results" on desired batch
4. View images in masonry grid
5. Download favorites
```

### Journey 3: "I want to compare batches"
```
1. Go to History
2. Open batch 1 in new tab
3. Open batch 2 in new tab
4. Compare side-by-side
5. Download best images
```

### Journey 4: "I want to share results"
```
1. Go to Results page
2. Click "Share" button
3. Copy link or use native share
4. Send to colleagues/clients
```

## 💡 Navigation Tips

### Quick Access
- **History is everywhere**: One click from any page
- **Back buttons**: Always return to previous context
- **Logo links**: Click logo to go home

### Keyboard Shortcuts (Browser)
- `Ctrl/Cmd + Click`: Open link in new tab
- `Esc`: Close fullscreen modal
- `Ctrl/Cmd + W`: Close current tab

### URL Structure
- Home: `/`
- Generate: `/generate`
- History: `/history`
- Results: `/results/job_[timestamp]_[random]`

### Bookmarkable URLs
- ✅ Home page
- ✅ Generate page
- ✅ History page
- ✅ Specific results page (shareable!)

## 🎯 Navigation Goals Achieved

✅ **Discoverability**: All features accessible within 2 clicks  
✅ **Consistency**: Same header pattern across pages  
✅ **Context**: Clear indication of current location  
✅ **Flexibility**: Multiple paths to same destination  
✅ **Efficiency**: Quick access to common actions  
✅ **Clarity**: Obvious next steps at each stage  

---

**Navigation Depth**: Maximum 2 levels from home  
**Average Clicks to Action**: 1-2 clicks  
**Back Button Behavior**: Consistent and predictable  
**Mobile Friendly**: Touch-optimized button sizes
