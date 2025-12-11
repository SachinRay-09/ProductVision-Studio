export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  style: 'minimalist' | 'luxury' | 'casual';
  image?: string;
}

export interface FIBOSchema {
  prompt: string;
  camera: {
    angle: string;
    lens: string;
    distance: number;
    focus_point?: string;
  };
  lighting: {
    key: number;
    fill: number;
    rim: number;
    backlight?: number;
    style?: string;
    key_light?: {
      intensity: number;
      angle: number;
      type: string;
    };
    fill_light?: {
      intensity: number;
      type: string;
    };
    rim_light?: {
      intensity: number;
      position: string;
    };
  };
  composition: {
    background: string;
    palette: string[];
    foreground_elements?: string[];
    depth_of_field?: string;
    mood?: string;
  };
  output: {
    resolution: string;
    hdr: boolean;
    bit_depth?: string;
    style_consistency?: number;
  };
  structure_influence?: number;
  negative_prompt?: string;
}

export interface GeneratedImage {
  id: string;
  productName: string;
  cameraAngle: string;
  lighting: string;
  imageUrl: string;
  hdrUrl: string;
  fiboSchema: FIBOSchema;
}

export interface Job {
  id: string;
  status: 'queued' | 'planning' | 'generating' | 'complete' | 'error';
  progress: number;
  images: GeneratedImage[];
  currentPhase?: string;
  eta?: number;
  mode?: 'simple' | 'professional' | 'admin-demo';
  referenceImage?: string;
}

export interface HealthStatus {
  ollama: boolean;
  comfyui: boolean;
  timestamp: number;
}
