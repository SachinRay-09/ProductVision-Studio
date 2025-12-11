'use client';

import { ProgressRing } from '@/components/ui/ProgressRing';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Zap, Cpu, Activity, CheckCircle, Loader } from 'lucide-react';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { useState, useEffect } from 'react';

interface ProgressTrackerProps {
  progress: number;
  status: string;
  eta?: number;
  imagesGenerated?: number;
  totalImages?: number;
}

export function ProgressTracker({
  progress,
  status,
  eta,
  imagesGenerated = 0,
  totalImages = 12,
}: ProgressTrackerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [animatedImages, setAnimatedImages] = useState(0);
  const [isClient, setIsClient] = useState(false);

  // Set client state
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Animate progress values
  useEffect(() => {
    const progressTimer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);
    
    const imagesTimer = setTimeout(() => {
      setAnimatedImages(imagesGenerated);
    }, 200);

    return () => {
      clearTimeout(progressTimer);
      clearTimeout(imagesTimer);
    };
  }, [progress, imagesGenerated]);

  const formatETA = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getStatusIcon = () => {
    if (progress === 100) return <CheckCircle className="w-5 h-5 text-green-400" />;
    if (progress > 0) return <Loader className="w-5 h-5 text-blue-400 animate-spin" />;
    return <Activity className="w-5 h-5 text-yellow-400" />;
  };

  const getPhaseColor = () => {
    if (progress === 100) return 'text-green-400';
    if (progress > 50) return 'text-blue-400';
    if (progress > 0) return 'text-yellow-400';
    return 'text-gray-400';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatedCard className="overflow-hidden">
        <div className="p-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Generation Progress</h3>
                <p className="text-sm text-white/60">AI is creating your images</p>
              </div>
            </div>
            {getStatusIcon()}
          </motion.div>

          {/* Progress Ring and Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Progress Ring */}
            <div className="flex justify-center">
              <ProgressRing 
                progress={animatedProgress} 
                size={140} 
                strokeWidth={10}
                label="Complete"
              />
            </div>

            {/* Live Stats */}
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/5 rounded-xl p-4 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-medium text-white">Current Phase</span>
                </div>
                <p className={`text-lg font-semibold ${getPhaseColor()}`}>
                  {status}
                </p>
              </motion.div>

              <div className="grid grid-cols-2 gap-3">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/5 rounded-xl p-3 border border-white/10"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-white/60">ETA</span>
                  </div>
                  <p className="text-lg font-bold text-white">
                    {eta ? formatETA(eta) : '--'}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white/5 rounded-xl p-3 border border-white/10"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Cpu className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-white/60">Images</span>
                  </div>
                  <motion.p 
                    className="text-lg font-bold text-white"
                    key={animatedImages}
                    initial={{ scale: 1.2, color: '#10b981' }}
                    animate={{ scale: 1, color: '#ffffff' }}
                    transition={{ duration: 0.3 }}
                  >
                    {animatedImages}/{totalImages}
                  </motion.p>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Image Generation Grid */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-white">Image Generation Status</span>
            </div>
            
            <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
              {Array.from({ length: totalImages }).map((_, i) => (
                <motion.div 
                  key={i} 
                  className="aspect-square relative"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <AnimatePresence mode="wait">
                    {i < imagesGenerated ? (
                      <motion.div
                        key="completed"
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="w-full h-full bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg border-2 border-green-400 flex items-center justify-center shadow-lg shadow-green-500/25"
                      >
                        <CheckCircle className="w-3 h-3 text-white" />
                      </motion.div>
                    ) : i === imagesGenerated && progress > 0 && progress < 100 ? (
                      <motion.div
                        key="generating"
                        className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg border-2 border-blue-400 flex items-center justify-center"
                        animate={{ 
                          boxShadow: prefersReducedMotion ? 'none' : [
                            '0 0 10px rgba(59, 130, 246, 0.5)',
                            '0 0 20px rgba(59, 130, 246, 0.8)',
                            '0 0 10px rgba(59, 130, 246, 0.5)'
                          ]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Loader className="w-3 h-3 text-white animate-spin" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="pending"
                        className="w-full h-full bg-white/5 rounded-lg border-2 border-white/20 flex items-center justify-center"
                      >
                        <div className="w-1 h-1 bg-white/40 rounded-full" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {/* Floating particles for active generation - Optimized */}
                  {i === imagesGenerated && progress > 0 && progress < 100 && !prefersReducedMotion && isClient && (
                    <div className="absolute inset-0 pointer-events-none">
                      {Array.from({ length: 2 }).map((_, particleIndex) => {
                        const randomX = Math.random() * 16 - 8 + '50%';
                        
                        return (
                          <motion.div
                            key={particleIndex}
                            className="absolute w-1 h-1 bg-blue-400/80 rounded-full will-change-transform"
                            initial={{ 
                              x: '50%', 
                              y: '50%',
                              opacity: 0 
                            }}
                            animate={{ 
                              x: randomX,
                              y: [null, '-15px', null],
                              opacity: [0, 0.8, 0]
                            }}
                            transition={{ 
                              duration: 2.5, 
                              repeat: Infinity, 
                              delay: particleIndex * 0.5,
                              ease: "linear"
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Progress Bar (Linear) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-6"
          >
            <div className="flex justify-between text-sm text-white/60 mb-2">
              <span>Overall Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${animatedProgress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        </div>
      </AnimatedCard>
    </motion.div>
  );
}
