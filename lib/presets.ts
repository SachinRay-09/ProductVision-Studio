export interface LightingPreset {
  key: number;
  fill: number;
  rim: number;
  backlight?: number;
  description: string;
  type: 'hard' | 'soft' | 'diffused';
  angle: number;
}

export interface StylePreset {
  colors: string[];
  mood: string;
  background: string;
  description: string;
}

export interface AspectRatio {
  label: string;
  value: string;
  width: number;
  height: number;
}

export const LIGHTING_PRESETS: Record<string, LightingPreset> = {
  studio_3point: {
    key: 0.8,
    fill: 0.4,
    rim: 0.6,
    backlight: 0.2,
    description: "Professional studio 3-point lighting setup",
    type: 'soft',
    angle: 45
  },
  dramatic_backlighting: {
    key: 0.6,
    fill: 0.2,
    rim: 0.9,
    backlight: 0.8,
    description: "High-contrast dramatic look with strong rim lighting",
    type: 'hard',
    angle: 135
  },
  golden_hour: {
    key: 0.7,
    fill: 0.3,
    rim: 0.4,
    description: "Warm, natural golden hour lighting",
    type: 'soft',
    angle: 60
  },
  high_key: {
    key: 0.9,
    fill: 0.7,
    rim: 0.3,
    description: "Bright, even lighting with minimal shadows",
    type: 'diffused',
    angle: 90
  },
  low_key: {
    key: 0.4,
    fill: 0.1,
    rim: 0.8,
    backlight: 0.3,
    description: "Moody, low-key lighting with deep shadows",
    type: 'hard',
    angle: 30
  },
  cinematic: {
    key: 0.6,
    fill: 0.3,
    rim: 0.7,
    backlight: 0.5,
    description: "Cinematic lighting with depth and atmosphere",
    type: 'soft',
    angle: 45
  },
  natural_window: {
    key: 0.8,
    fill: 0.5,
    rim: 0.2,
    description: "Soft natural window light",
    type: 'diffused',
    angle: 90
  },
  product_hero: {
    key: 0.85,
    fill: 0.6,
    rim: 0.4,
    description: "Optimized for hero product shots",
    type: 'soft',
    angle: 45
  }
};

export const STYLE_PRESETS: Record<string, StylePreset> = {
  luxury: {
    colors: ["#ffffff", "#f5f5f5", "#1a1a1a", "#d4af37"],
    mood: "premium",
    background: "gradient_luxury",
    description: "Premium luxury aesthetic with gold accents"
  },
  minimalist: {
    colors: ["#ffffff", "#f8f8f8", "#e8e8e8"],
    mood: "clean",
    background: "white_studio",
    description: "Clean, minimal design with pure whites"
  },
  vintage: {
    colors: ["#f4e4bc", "#d2b48c", "#8b4513", "#2f1b14"],
    mood: "nostalgic",
    background: "textured_vintage",
    description: "Warm vintage tones with aged textures"
  },
  modern: {
    colors: ["#ffffff", "#2c3e50", "#3498db", "#95a5a6"],
    mood: "contemporary",
    background: "gradient_modern",
    description: "Contemporary design with bold contrasts"
  },
  artistic: {
    colors: ["#ff6b6b", "#4ecdc4", "#45b7d1", "#f9ca24"],
    mood: "creative",
    background: "artistic_blur",
    description: "Creative and expressive color palette"
  },
  natural: {
    colors: ["#f5f5dc", "#deb887", "#8fbc8f", "#556b2f"],
    mood: "organic",
    background: "natural_texture",
    description: "Earth tones and natural textures"
  },
  tech: {
    colors: ["#000000", "#1e1e1e", "#00d4ff", "#ffffff"],
    mood: "futuristic",
    background: "tech_gradient",
    description: "High-tech aesthetic with neon accents"
  },
  elegant: {
    colors: ["#f8f8ff", "#e6e6fa", "#dda0dd", "#9370db"],
    mood: "sophisticated",
    background: "elegant_gradient",
    description: "Sophisticated purple and lavender tones"
  }
};

export const ASPECT_RATIOS: AspectRatio[] = [
  { label: "Square (1:1)", value: "1024x1024", width: 1024, height: 1024 },
  { label: "Portrait (4:5)", value: "1024x1280", width: 1024, height: 1280 },
  { label: "Portrait (3:4)", value: "1024x1365", width: 1024, height: 1365 },
  { label: "Landscape (16:9)", value: "1365x768", width: 1365, height: 768 },
  { label: "Landscape (3:2)", value: "1365x910", width: 1365, height: 910 },
  { label: "Wide (21:9)", value: "1365x585", width: 1365, height: 585 }
];

export const CAMERA_ANGLES = [
  { value: "hero", label: "Hero Shot", description: "Main product showcase angle" },
  { value: "3_4_view", label: "3/4 View", description: "45-degree angle showing depth" },
  { value: "detail", label: "Detail Shot", description: "Close-up of key features" },
  { value: "lifestyle", label: "Lifestyle", description: "Product in use context" },
  { value: "top_down", label: "Top Down", description: "Overhead flat lay style" },
  { value: "side_profile", label: "Side Profile", description: "Clean side view" }
];

export const LENS_OPTIONS = [
  { value: "35mm", label: "35mm", description: "Wide angle, context" },
  { value: "50mm", label: "50mm", description: "Natural perspective" },
  { value: "85mm", label: "85mm", description: "Portrait, compression" },
  { value: "100mm_macro", label: "100mm Macro", description: "Extreme detail" }
];

export const BACKGROUND_TYPES = [
  { value: "white_studio", label: "White Studio", description: "Pure white seamless" },
  { value: "gradient", label: "Gradient", description: "Subtle color gradient" },
  { value: "natural", label: "Natural", description: "Organic textures" },
  { value: "textured", label: "Textured", description: "Subtle surface texture" },
  { value: "blur", label: "Blur", description: "Soft focus background" },
  { value: "lifestyle", label: "Lifestyle", description: "Real environment context" }
];

export const COLOR_PALETTES = {
  monochrome: ["#ffffff", "#f5f5f5", "#e0e0e0", "#cccccc"],
  warm: ["#fff8dc", "#ffd700", "#ff8c00", "#dc143c"],
  cool: ["#f0f8ff", "#87ceeb", "#4682b4", "#191970"],
  earth: ["#f5f5dc", "#deb887", "#cd853f", "#8b4513"],
  pastel: ["#ffe4e1", "#e0ffff", "#f0fff0", "#fff0f5"],
  vibrant: ["#ff1493", "#00bfff", "#32cd32", "#ffd700"],
  luxury: ["#ffffff", "#f5f5f5", "#d4af37", "#1a1a1a"],
  tech: ["#000000", "#1e1e1e", "#00d4ff", "#ffffff"]
};