'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

interface ReferenceImageUploadZoneProps {
  onImageUpload?: (image: string | null) => void;
  currentImage?: string | null;
}

export function ReferenceImageUploadZone({ onImageUpload, currentImage }: ReferenceImageUploadZoneProps) {
  const [image, setImage] = useState<string | null>(currentImage || null);
  const [isDragging, setIsDragging] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0] && files[0].type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImage(result);
        onImageUpload?.(result);
      };
      reader.readAsDataURL(files[0]);
    }
  }, [onImageUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImage(result);
        onImageUpload?.(result);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const removeImage = useCallback(() => {
    setImage(null);
    onImageUpload?.(null);
  }, [onImageUpload]);

  return (
    <motion.div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      animate={{ 
        scale: prefersReducedMotion ? 1 : (isDragging ? 1.02 : 1),
        borderColor: isDragging ? '#0ea5e9' : '#334155'
      }}
      className="relative rounded-2xl border-2 border-dashed border-slate-700 p-8 bg-white/5 backdrop-blur-sm transition-colors cursor-pointer hover:bg-white/10 group"
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        aria-label="Upload reference image"
      />

      {image ? (
        <div className="relative">
          <img 
            src={image} 
            alt="Reference" 
            className="w-full rounded-lg max-h-64 object-cover"
          />
          <motion.button
            whileHover={{ scale: prefersReducedMotion ? 1 : 1.1 }}
            whileTap={{ scale: prefersReducedMotion ? 1 : 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              removeImage();
            }}
            className="absolute top-2 right-2 p-2 bg-red-600 rounded-full hover:bg-red-700 transition-colors z-20"
            aria-label="Remove image"
          >
            <X className="w-4 h-4 text-white" />
          </motion.button>
          
          {/* Image overlay info */}
          <div className="absolute bottom-2 left-2 right-2 bg-black/50 backdrop-blur-sm rounded-lg p-2">
            <div className="flex items-center gap-2 text-white text-sm">
              <ImageIcon className="w-4 h-4" />
              <span>Reference Image Uploaded</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <motion.div
            animate={{ y: prefersReducedMotion ? 0 : (isDragging ? -5 : 0) }}
            className="flex justify-center mb-4"
          >
            <div className="p-4 rounded-full bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
              <Upload className="w-12 h-12 text-blue-400" />
            </div>
          </motion.div>
          
          <p className="text-white font-semibold mb-2">Drop reference image here</p>
          <p className="text-white/60 text-sm">or click to browse</p>
          
          {/* Animated particles - Optimized */}
          {isDragging && !prefersReducedMotion && isClient && (
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: 3 }).map((_, i) => {
                const randomX = Math.random() * 100 + '%';
                const randomY = Math.random() * 100 + '%';
                
                return (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-blue-400/80 rounded-full will-change-transform"
                    initial={{ 
                      x: randomX, 
                      y: randomY,
                      opacity: 0 
                    }}
                    animate={{ 
                      y: '-15px',
                      opacity: [0, 0.8, 0]
                    }}
                    transition={{ 
                      duration: 2.5, 
                      repeat: Infinity, 
                      delay: i * 0.3,
                      ease: "linear"
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}