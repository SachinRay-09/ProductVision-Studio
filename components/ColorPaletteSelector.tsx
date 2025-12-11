'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { COLOR_PALETTES } from '@/lib/presets';
import { Palette, Plus, X, RotateCcw } from 'lucide-react';

interface ColorPaletteSelectorProps {
  selectedColors: string[];
  onColorsChange: (colors: string[]) => void;
}

export function ColorPaletteSelector({ selectedColors, onColorsChange }: ColorPaletteSelectorProps) {
  const [customColor, setCustomColor] = useState('#ffffff');
  const [selectedPalette, setSelectedPalette] = useState<string | null>(null);

  const applyPalette = (paletteKey: string, colors: string[]) => {
    setSelectedPalette(paletteKey);
    onColorsChange(colors);
  };

  const addCustomColor = () => {
    if (selectedColors.length < 6 && !selectedColors.includes(customColor)) {
      onColorsChange([...selectedColors, customColor]);
    }
  };

  const removeColor = (index: number) => {
    const newColors = selectedColors.filter((_, i) => i !== index);
    onColorsChange(newColors);
    setSelectedPalette(null);
  };

  const resetColors = () => {
    onColorsChange(['#ffffff', '#f5f5f5', '#e0e0e0']);
    setSelectedPalette('monochrome');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Color Palette
        </h3>
        <p className="text-sm text-gray-300">Choose colors that will influence the overall aesthetic</p>
      </div>

      {/* Current Palette Display */}
      <Card className="bg-white/10 border-white/20">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-white">Current Palette</h4>
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-white/10 border-white/20 text-gray-300">
                {selectedColors.length} colors
              </Badge>
              <Button
                size="sm"
                variant="ghost"
                onClick={resetColors}
                className="text-gray-400 hover:text-white"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                Reset
              </Button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedColors.map((color, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="relative group"
              >
                <div
                  className="w-12 h-12 rounded-lg border-2 border-white/20 shadow-lg cursor-pointer"
                  style={{ backgroundColor: color }}
                  title={color}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeColor(index)}
                  className="absolute -top-2 -right-2 w-5 h-5 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </Button>
                <div className="text-xs text-gray-400 mt-1 text-center">
                  {color}
                </div>
              </motion.div>
            ))}
            
            {selectedColors.length < 6 && (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-lg border-2 border-dashed border-white/30 flex items-center justify-center">
                  <Plus className="w-4 h-4 text-gray-400" />
                </div>
                <div className="text-xs text-gray-400 mt-1">Add Color</div>
              </div>
            )}
          </div>

          {/* Custom Color Input */}
          {selectedColors.length < 6 && (
            <div className="flex gap-2">
              <Input
                type="color"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                className="w-16 h-10 p-1 bg-white/10 border-white/20"
              />
              <Input
                type="text"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                placeholder="#ffffff"
                className="flex-1 bg-white/10 border-white/20 text-white"
              />
              <Button
                onClick={addCustomColor}
                disabled={selectedColors.includes(customColor)}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Preset Palettes */}
      <div>
        <h4 className="font-medium text-white mb-3">Preset Palettes</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(COLOR_PALETTES).map(([key, colors]) => (
            <motion.div
              key={key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className={`cursor-pointer transition-all duration-300 ${
                  selectedPalette === key
                    ? 'bg-blue-500/30 border-blue-400 shadow-lg shadow-blue-500/25'
                    : 'bg-white/5 border-white/20 hover:bg-white/10'
                }`}
                onClick={() => applyPalette(key, colors)}
              >
                <div className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium text-white capitalize">
                      {key.replace(/_/g, ' ')}
                    </h5>
                    {selectedPalette === key && (
                      <Badge className="bg-blue-500 text-white border-0 text-xs">
                        Active
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex gap-1 mb-2">
                    {colors.map((color, index) => (
                      <div
                        key={index}
                        className="w-6 h-6 rounded border border-white/20"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                  
                  <div className="text-xs text-gray-400">
                    {colors.length} colors • Click to apply
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Palette Tips */}
      <Card className="bg-white/5 border-white/20">
        <div className="p-4">
          <h4 className="font-medium text-white mb-2">Color Palette Tips</h4>
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
              <span>Use 3-4 colors for best results</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
              <span>Include both light and dark tones for contrast</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
              <span>Colors influence background, lighting, and overall mood</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
              <span>Monochrome palettes work great for product photography</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}