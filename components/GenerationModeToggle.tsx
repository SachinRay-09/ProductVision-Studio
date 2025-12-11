'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Zap, Settings, Sparkles, Camera } from 'lucide-react';

interface GenerationModeToggleProps {
  mode: 'simple' | 'professional';
  onModeChange: (mode: 'simple' | 'professional') => void;
}

export function GenerationModeToggle({ mode, onModeChange }: GenerationModeToggleProps) {
  return (
    <div className="mb-8">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">Choose Generation Mode</h2>
        <p className="text-gray-200">Select the mode that best fits your needs</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Simple Mode */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Card 
            className={`cursor-pointer transition-all duration-300 ${
              mode === 'simple' 
                ? 'bg-blue-500/30 border-blue-400 shadow-lg shadow-blue-500/25' 
                : 'bg-white/10 border-white/20 hover:bg-white/15'
            }`}
            onClick={() => onModeChange('simple')}
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-3 rounded-lg ${mode === 'simple' ? 'bg-blue-500' : 'bg-white/20'}`}>
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Simple Generate</h3>
                  <p className="text-sm text-gray-300">Quick and easy</p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-gray-200 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <span>Fast setup - just enter product details</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <span>Automatic optimization</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <span>1-12 images in minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <span>Perfect for quick prototypes</span>
                </div>
              </div>
              
              <div className="text-xs text-gray-400">
                Best for: Quick tests, prototypes, simple products
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Professional Mode */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Card 
            className={`cursor-pointer transition-all duration-300 ${
              mode === 'professional' 
                ? 'bg-purple-500/30 border-purple-400 shadow-lg shadow-purple-500/25' 
                : 'bg-white/10 border-white/20 hover:bg-white/15'
            }`}
            onClick={() => onModeChange('professional')}
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-3 rounded-lg ${mode === 'professional' ? 'bg-purple-500' : 'bg-white/20'}`}>
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    Professional Mode
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                  </h3>
                  <p className="text-sm text-gray-300">Advanced controls</p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-gray-200 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Reference image support</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Advanced lighting presets</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Style library & color palettes</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  <span>Structure influence control</span>
                </div>
              </div>
              
              <div className="text-xs text-gray-400">
                Best for: Professional shoots, brand consistency, complex products
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Mode Description */}
      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 text-center"
      >
        <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-lg p-4 max-w-2xl mx-auto">
          {mode === 'simple' ? (
            <div className="flex items-center justify-center gap-2 text-blue-200">
              <Zap className="w-5 h-5" />
              <span className="font-medium">Simple Mode Active</span>
              <span className="text-sm">- Quick generation with smart defaults</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-purple-200">
              <Camera className="w-5 h-5" />
              <span className="font-medium">Professional Mode Active</span>
              <span className="text-sm">- Full control over every parameter</span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}