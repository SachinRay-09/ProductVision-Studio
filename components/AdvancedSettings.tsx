'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ASPECT_RATIOS, CAMERA_ANGLES, LENS_OPTIONS, BACKGROUND_TYPES } from '@/lib/presets';
import { ChevronDown, ChevronUp, Settings, Camera, Aperture, Focus, Minus } from 'lucide-react';

interface AdvancedSettingsProps {
  settings: {
    aspectRatio: string;
    numImages: number;
    cameraAngle: string;
    lens: string;
    background: string;
    structureInfluence: number;
    styleConsistency: number;
    negativePrompt: string;
  };
  onSettingsChange: (settings: any) => void;
}

export function AdvancedSettings({ settings, onSettingsChange }: AdvancedSettingsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateSetting = (key: string, value: any) => {
    onSettingsChange({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="space-y-4">
      <Card className="bg-white/10 border-white/20">
        <div className="p-4">
          <Button
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center justify-between text-white hover:bg-white/10"
          >
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              <span className="font-medium">Advanced Settings</span>
              <Badge variant="outline" className="bg-white/10 border-white/20 text-gray-300">
                Professional
              </Badge>
            </div>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4 space-y-6">
                  {/* Basic Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Aspect Ratio */}
                    <div className="space-y-2">
                      <Label className="text-white flex items-center gap-2">
                        <Aperture className="w-4 h-4" />
                        Aspect Ratio
                      </Label>
                      <Select
                        value={settings.aspectRatio}
                        onValueChange={(value) => updateSetting('aspectRatio', value)}
                      >
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-900 border-gray-700">
                          {ASPECT_RATIOS.map((ratio) => (
                            <SelectItem key={ratio.value} value={ratio.value} className="text-white">
                              {ratio.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="text-xs text-gray-400">
                        Current: {settings.aspectRatio}
                      </div>
                    </div>

                    {/* Number of Images */}
                    <div className="space-y-2">
                      <Label className="text-white flex items-center gap-2">
                        <Camera className="w-4 h-4" />
                        Number of Images
                      </Label>
                      <div className="space-y-2">
                        <Slider
                          value={[settings.numImages]}
                          onValueChange={(value) => updateSetting('numImages', value[0])}
                          max={12}
                          min={1}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-400">
                          <span>1</span>
                          <span className="text-white font-medium">{settings.numImages} images</span>
                          <span>12</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Camera & Lens Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Camera Angle */}
                    <div className="space-y-2">
                      <Label className="text-white">Camera Angle</Label>
                      <Select
                        value={settings.cameraAngle}
                        onValueChange={(value) => updateSetting('cameraAngle', value)}
                      >
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-900 border-gray-700">
                          {CAMERA_ANGLES.map((angle) => (
                            <SelectItem key={angle.value} value={angle.value} className="text-white">
                              <div>
                                <div>{angle.label}</div>
                                <div className="text-xs text-gray-400">{angle.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Lens Selection */}
                    <div className="space-y-2">
                      <Label className="text-white flex items-center gap-2">
                        <Focus className="w-4 h-4" />
                        Lens
                      </Label>
                      <Select
                        value={settings.lens}
                        onValueChange={(value) => updateSetting('lens', value)}
                      >
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-900 border-gray-700">
                          {LENS_OPTIONS.map((lens) => (
                            <SelectItem key={lens.value} value={lens.value} className="text-white">
                              <div>
                                <div>{lens.label}</div>
                                <div className="text-xs text-gray-400">{lens.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Background */}
                  <div className="space-y-2">
                    <Label className="text-white">Background Style</Label>
                    <Select
                      value={settings.background}
                      onValueChange={(value) => updateSetting('background', value)}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700">
                        {BACKGROUND_TYPES.map((bg) => (
                          <SelectItem key={bg.value} value={bg.value} className="text-white">
                            <div>
                              <div>{bg.label}</div>
                              <div className="text-xs text-gray-400">{bg.description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* AI Control Sliders */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-white">AI Generation Control</h4>
                    
                    {/* Structure Influence */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-white">Structure Influence</Label>
                        <Badge variant="outline" className="bg-white/10 border-white/20 text-gray-300">
                          {Math.round(settings.structureInfluence * 100)}%
                        </Badge>
                      </div>
                      <Slider
                        value={[settings.structureInfluence]}
                        onValueChange={(value) => updateSetting('structureInfluence', value[0])}
                        max={1}
                        min={0}
                        step={0.05}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Loose (0%)</span>
                        <span>Balanced (50%)</span>
                        <span>Strict (100%)</span>
                      </div>
                      <p className="text-xs text-gray-400">
                        How closely the generated image should follow the reference structure
                      </p>
                    </div>

                    {/* Style Consistency */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-white">Style Consistency</Label>
                        <Badge variant="outline" className="bg-white/10 border-white/20 text-gray-300">
                          {Math.round(settings.styleConsistency * 100)}%
                        </Badge>
                      </div>
                      <Slider
                        value={[settings.styleConsistency]}
                        onValueChange={(value) => updateSetting('styleConsistency', value[0])}
                        max={1}
                        min={0.3}
                        step={0.05}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Creative (30%)</span>
                        <span>Balanced (65%)</span>
                        <span>Consistent (100%)</span>
                      </div>
                      <p className="text-xs text-gray-400">
                        How consistent the style should be across all generated images
                      </p>
                    </div>
                  </div>

                  {/* Negative Prompt */}
                  <div className="space-y-2">
                    <Label className="text-white flex items-center gap-2">
                      <Minus className="w-4 h-4" />
                      Negative Prompt
                    </Label>
                    <Textarea
                      value={settings.negativePrompt}
                      onChange={(e) => updateSetting('negativePrompt', e.target.value)}
                      placeholder="Elements to avoid (e.g., blurry, low quality, watermark, text, logos)"
                      className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 resize-none"
                      rows={3}
                    />
                    <p className="text-xs text-gray-400">
                      Specify what you don't want in the generated images
                    </p>
                  </div>

                  {/* Quick Presets */}
                  <div className="space-y-2">
                    <Label className="text-white">Quick Presets</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                        onClick={() => {
                          updateSetting('structureInfluence', 0.8);
                          updateSetting('styleConsistency', 0.9);
                          updateSetting('negativePrompt', 'blurry, low quality, distorted');
                        }}
                      >
                        High Quality
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                        onClick={() => {
                          updateSetting('structureInfluence', 0.4);
                          updateSetting('styleConsistency', 0.5);
                          updateSetting('negativePrompt', '');
                        }}
                      >
                        Creative
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                        onClick={() => {
                          updateSetting('structureInfluence', 0.7);
                          updateSetting('styleConsistency', 0.8);
                          updateSetting('negativePrompt', 'watermark, text, logo, signature');
                        }}
                      >
                        Commercial
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                        onClick={() => {
                          updateSetting('structureInfluence', 0.6);
                          updateSetting('styleConsistency', 0.6);
                          updateSetting('negativePrompt', 'blurry, low quality');
                        }}
                      >
                        Balanced
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Card>
    </div>
  );
}