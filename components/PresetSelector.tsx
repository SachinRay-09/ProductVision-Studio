'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LIGHTING_PRESETS, STYLE_PRESETS, LightingPreset, StylePreset } from '@/lib/presets';
import { Lightbulb, Palette, Zap, Eye } from 'lucide-react';

interface PresetSelectorProps {
  selectedLighting?: string;
  selectedStyle?: string;
  onLightingChange: (preset: string, data: LightingPreset) => void;
  onStyleChange: (preset: string, data: StylePreset) => void;
}

export function PresetSelector({
  selectedLighting,
  selectedStyle,
  onLightingChange,
  onStyleChange
}: PresetSelectorProps) {
  const [previewMode, setPreviewMode] = useState<'lighting' | 'style' | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">Preset Library</h3>
        <p className="text-sm text-gray-300">Choose from professional presets or customize your own</p>
      </div>

      <Tabs defaultValue="lighting" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white/10 border border-white/20">
          <TabsTrigger value="lighting" className="data-[state=active]:bg-white/20">
            <Lightbulb className="w-4 h-4 mr-2" />
            Lighting Presets
          </TabsTrigger>
          <TabsTrigger value="style" className="data-[state=active]:bg-white/20">
            <Palette className="w-4 h-4 mr-2" />
            Style Presets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lighting" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(LIGHTING_PRESETS).map(([key, preset]) => (
              <motion.div
                key={key}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={`cursor-pointer transition-all duration-300 ${
                    selectedLighting === key
                      ? 'bg-blue-500/30 border-blue-400 shadow-lg shadow-blue-500/25'
                      : 'bg-white/5 border-white/20 hover:bg-white/10'
                  }`}
                  onClick={() => onLightingChange(key, preset)}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-white capitalize mb-1">
                          {key.replace(/_/g, ' ')}
                        </h4>
                        <p className="text-xs text-gray-300 mb-2">{preset.description}</p>
                      </div>
                      {selectedLighting === key && (
                        <Badge className="bg-blue-500 text-white border-0">
                          Active
                        </Badge>
                      )}
                    </div>

                    {/* Lighting Visualization */}
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Key Light</span>
                        <span className="text-white">{Math.round(preset.key * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-yellow-400 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${preset.key * 100}%` }}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Fill Light</span>
                        <span className="text-white">{Math.round(preset.fill * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-blue-400 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${preset.fill * 100}%` }}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Rim Light</span>
                        <span className="text-white">{Math.round(preset.rim * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-purple-400 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${preset.rim * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        <Badge variant="outline" className="text-xs bg-white/10 border-white/20 text-gray-300">
                          {preset.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs bg-white/10 border-white/20 text-gray-300">
                          {preset.angle}°
                        </Badge>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-gray-400 hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewMode(previewMode === 'lighting' ? null : 'lighting');
                        }}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="style" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(STYLE_PRESETS).map(([key, preset]) => (
              <motion.div
                key={key}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className={`cursor-pointer transition-all duration-300 ${
                    selectedStyle === key
                      ? 'bg-purple-500/30 border-purple-400 shadow-lg shadow-purple-500/25'
                      : 'bg-white/5 border-white/20 hover:bg-white/10'
                  }`}
                  onClick={() => onStyleChange(key, preset)}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-white capitalize mb-1">
                          {key}
                        </h4>
                        <p className="text-xs text-gray-300 mb-2">{preset.description}</p>
                      </div>
                      {selectedStyle === key && (
                        <Badge className="bg-purple-500 text-white border-0">
                          Active
                        </Badge>
                      )}
                    </div>

                    {/* Color Palette Preview */}
                    <div className="mb-3">
                      <div className="text-xs text-gray-400 mb-2">Color Palette</div>
                      <div className="flex gap-1">
                        {preset.colors.map((color, index) => (
                          <div
                            key={index}
                            className="w-6 h-6 rounded border border-white/20 shadow-sm"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        <Badge variant="outline" className="text-xs bg-white/10 border-white/20 text-gray-300">
                          {preset.mood}
                        </Badge>
                        <Badge variant="outline" className="text-xs bg-white/10 border-white/20 text-gray-300">
                          {preset.background.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-gray-400 hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewMode(previewMode === 'style' ? null : 'style');
                        }}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Apply Section */}
      <Card className="bg-white/5 border-white/20">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-yellow-400" />
            <h4 className="font-semibold text-white">Quick Combinations</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <Button
              size="sm"
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => {
                onLightingChange('studio_3point', LIGHTING_PRESETS.studio_3point);
                onStyleChange('luxury', STYLE_PRESETS.luxury);
              }}
            >
              Luxury Studio
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => {
                onLightingChange('natural_window', LIGHTING_PRESETS.natural_window);
                onStyleChange('minimalist', STYLE_PRESETS.minimalist);
              }}
            >
              Clean Minimal
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => {
                onLightingChange('dramatic_backlighting', LIGHTING_PRESETS.dramatic_backlighting);
                onStyleChange('artistic', STYLE_PRESETS.artistic);
              }}
            >
              Dramatic Art
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}