'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

interface AnimatedCardProps {
  children: ReactNode;
  delay?: number;
  hoverScale?: number;
  className?: string;
  onClick?: () => void;
}

export function AnimatedCard({ 
  children, 
  delay = 0, 
  hoverScale = 1.02, 
  className = '', 
  onClick 
}: AnimatedCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: prefersReducedMotion ? 0 : delay }}
      whileHover={{ scale: prefersReducedMotion ? 1 : hoverScale }}
      whileTap={{ scale: prefersReducedMotion ? 1 : 0.98 }}
      onClick={onClick}
      className={`group relative rounded-2xl border border-white/10 backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 hover:border-white/20 transition-colors cursor-pointer will-change-transform ${className}`}
    >
      {/* Animated gradient border on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-blue-500/0 group-hover:from-blue-500/20 group-hover:via-purple-500/20 group-hover:to-blue-500/20 transition-all pointer-events-none" />
      
      {/* Shimmer effect */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/8 to-transparent will-change-transform"
          initial={{ x: '-100%' }}
          animate={{ x: prefersReducedMotion ? '-100%' : '100%' }}
          transition={{ 
            duration: prefersReducedMotion ? 0 : 4, 
            repeat: prefersReducedMotion ? 0 : Infinity, 
            repeatDelay: 3,
            ease: "linear"
          }}
        />
      </div>
      
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}