// Design system tokens for award-winning UI
export const COLORS = {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
    900: '#001f3f'
  },
  accent: {
    violet: '#a78bfa',
    emerald: '#10b981',
    rose: '#f43f5e',
    amber: '#f59e0b',
    cyan: '#06b6d4'
  },
  dark: {
    bg: '#0f172a',
    surface: '#1e293b',
    border: '#334155',
    text: '#f8fafc',
    textMuted: '#94a3b8'
  }
};

export const ANIMATIONS = {
  fadeIn: { 
    duration: 0.3, 
    ease: 'easeOut' 
  },
  slideUp: { 
    duration: 0.4, 
    ease: 'easeOut' 
  },
  scaleIn: { 
    duration: 0.3, 
    ease: 'easeOut' 
  },
  shimmer: { 
    duration: 2, 
    ease: 'easeInOut', 
    repeat: Infinity 
  },
  bounce: {
    duration: 0.6,
    ease: [0.68, -0.55, 0.265, 1.55]
  }
};

export const SPACING = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
  '3xl': '4rem'
};

export const SHADOWS = {
  glow: '0 0 20px rgba(14, 165, 233, 0.3)',
  glowHover: '0 0 30px rgba(14, 165, 233, 0.5)',
  card: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  cardHover: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
};

export const GRADIENTS = {
  primary: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
  secondary: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
  accent: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
  mesh: 'radial-gradient(circle at 20% 80%, rgba(14, 165, 233, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.15) 0%, transparent 50%)'
};