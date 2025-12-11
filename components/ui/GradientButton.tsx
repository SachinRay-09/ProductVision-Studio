'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

interface GradientButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  icon?: ReactNode;
}

export function GradientButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  icon
}: GradientButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-blue-500/25',
    secondary: 'bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 shadow-purple-500/25',
    accent: 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 shadow-emerald-500/25'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };

  return (
    <motion.button
      whileHover={{ scale: prefersReducedMotion ? 1 : 1.05 }}
      whileTap={{ scale: prefersReducedMotion ? 1 : 0.95 }}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-xl font-semibold text-white shadow-lg hover:shadow-2xl 
        transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2
        will-change-transform ${variants[variant]} ${sizes[size]} ${className}
      `}
    >
      {/* Shimmer effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 will-change-transform"
        initial={{ x: '-100%' }}
        whileHover={{ x: prefersReducedMotion ? '-100%' : '100%' }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: "linear" }}
        style={{ pointerEvents: 'none' }}
      />

      {loading ? (
        <motion.div
          animate={{ rotate: prefersReducedMotion ? 0 : 360 }}
          transition={{ duration: prefersReducedMotion ? 0 : 1, repeat: prefersReducedMotion ? 0 : Infinity }}
          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
        />
      ) : (
        icon
      )}
      
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}