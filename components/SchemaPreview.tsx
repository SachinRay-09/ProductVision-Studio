'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { FIBOSchema } from '@/lib/types';
import { Eye, Edit, CheckCircle, X, Sparkles, Camera, Lightbulb, Palette } from 'lucide-react';

interface SchemaPreviewProps {
  schema: FIBOSchema;
  systemPrompt?: string;
  ollamaResponse?: string;
  settings: any;
  product: any;
  onApprove: (schema: FIBOSchema) => void;
  onEdit: () => void;
  onCancel: () => void;
  onRegenerate?: (data: any) => Promise<void>;
  isGenerating?: boolean;
}

export function SchemaPreview({ 
  schema, 
  systemPrompt,
  ollamaResponse,
  settings, 
  product, 
  onApprove, 
  onEdit, 
  onCancel,
  onRegenerate,
  isGenerating = false 
}: SchemaPreviewProps) {
  const [editedSchema, setEditedSchema] = useState(schema);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(schema.prompt);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleSaveEdit = () => {
    const updatedSchema = {
      ...editedSchema,
      prompt: editedPrompt
    };
    setEditedSchema(updatedSchema);
    setIsEditing(false);
  };

  const handleApprove = () => {
    onApprove(editedSchema);
  };

  const handleRegenerate = async () => {
    if (onRegenerate) {
      setIsRegenerating(true);
      try {
        await onRegenerate({
          product,
          settings
        });
      } catch (error) {
        console.error('Regeneration failed:', error);
      } finally {
        setIsRegenerating(false);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-gradient-to-br from-purple-900/70 to-blue-900/70 backdrop-blur-xl border border-white/30 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Sparkles className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Schema Preview</h2>
                  <p className="text-gray-300">Review the AI-generated parameters before proceeding</p>
                </div>
              </div>
              <Button
                onClick={onCancel}
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </Button>
            </div>

            {/* Product Info */}
            <Card className="bg-white/15 border-white/30 mb-6 backdrop-blur-sm">
              <div className="p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Product: {product.name}</h3>
                <p className="text-gray-300 text-sm mb-3">{product.description}</p>
                <div className="flex gap-2">
                  <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30">
                    {settings.numImages} images
                  </Badge>
                  <Badge className="bg-green-500/20 text-green-200 border-green-400/30">
                    {settings.aspectRatio}
                  </Badge>
                  <Badge className="bg-purple-500/20 text-purple-200 border-purple-400/30">
                    {settings.cameraAngle}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Schema Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Camera Settings */}
              <Card className="bg-white/10 border-white/25 backdrop-blur-sm">
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Camera className="w-5 h-5 text-blue-400" />
                    <h4 className="font-semibold text-white">Camera</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Angle:</span>
                      <span className="text-white">{editedSchema.camera.angle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Lens:</span>
                      <span className="text-white">{editedSchema.camera.lens}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Distance:</span>
                      <span className="text-white">{editedSchema.camera.distance}m</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Lighting Settings */}
              <Card className="bg-white/10 border-white/25 backdrop-blur-sm">
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-5 h-5 text-yellow-400" />
                    <h4 className="font-semibold text-white">Lighting</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Key:</span>
                      <span className="text-white">{Math.round((editedSchema.lighting.key || 0) * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Fill:</span>
                      <span className="text-white">{Math.round((editedSchema.lighting.fill || 0) * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Rim:</span>
                      <span className="text-white">{Math.round((editedSchema.lighting.rim || 0) * 100)}%</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Composition Settings */}
              <Card className="bg-white/10 border-white/25 backdrop-blur-sm">
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Palette className="w-5 h-5 text-green-400" />
                    <h4 className="font-semibold text-white">Composition</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Background:</span>
                      <span className="text-white text-xs">{editedSchema.composition.background}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Colors:</span>
                      <div className="flex gap-1 mt-1">
                        {(editedSchema.composition.palette || []).slice(0, 3).map((color, i) => (
                          <div
                            key={i}
                            className="w-4 h-4 rounded border border-white/20"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Prompt Preview/Edit */}
            <Card className="bg-white/10 border-white/25 mb-6 backdrop-blur-sm">
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-white">Generated Prompt</h4>
                  <Button
                    onClick={() => setIsEditing(!isEditing)}
                    variant="outline"
                    size="sm"
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    {isEditing ? 'Cancel' : 'Edit'}
                  </Button>
                </div>
                
                {isEditing ? (
                  <div className="space-y-3">
                    <Textarea
                      value={editedPrompt}
                      onChange={(e) => setEditedPrompt(e.target.value)}
                      className="bg-white/10 border-white/20 text-white min-h-[120px]"
                      placeholder="Edit the prompt..."
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSaveEdit}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600"
                      >
                        Save Changes
                      </Button>
                      <Button
                        onClick={() => {
                          setEditedPrompt(schema.prompt);
                          setIsEditing(false);
                        }}
                        size="sm"
                        variant="outline"
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        Reset
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-black/40 rounded-lg p-3 text-sm text-white font-mono border border-white/10">
                    {editedPrompt}
                  </div>
                )}
              </div>
            </Card>

            {/* System Prompt & Ollama Response */}
            {(systemPrompt || ollamaResponse) && (
              <Card className="bg-white/10 border-white/25 mb-6 backdrop-blur-sm">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-white">AI Generation Details</h4>
                    {onRegenerate && (
                      <Button
                        onClick={handleRegenerate}
                        disabled={isRegenerating || isGenerating}
                        size="sm"
                        className="bg-purple-500 hover:bg-purple-600 text-white"
                      >
                        {isRegenerating ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            Regenerating...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Regenerate JSON Schema
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* System Prompt */}
                    {systemPrompt && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-300 mb-2">System Prompt Sent to Ollama</h5>
                        <div className="bg-black/40 rounded-lg p-3 max-h-64 overflow-y-auto border border-white/10">
                          <pre className="text-xs text-white whitespace-pre-wrap font-mono leading-relaxed">
                            {systemPrompt}
                          </pre>
                        </div>
                      </div>
                    )}
                    
                    {/* Ollama Response */}
                    {ollamaResponse && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-300 mb-2">JSON Response from Gemma3:4b</h5>
                        <div className="bg-black/40 rounded-lg p-3 max-h-64 overflow-y-auto border border-white/10">
                          <pre className="text-xs text-white whitespace-pre-wrap font-mono leading-relaxed">
                            {ollamaResponse}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3 text-xs text-gray-400">
                    This section shows the exact prompt sent to Ollama and the raw JSON response received from the Gemma3:4b model.
                  </div>
                </div>
              </Card>
            )}

            {/* Advanced Settings Preview */}
            <Card className="bg-white/10 border-white/25 mb-6 backdrop-blur-sm">
              <div className="p-4">
                <h4 className="font-semibold text-white mb-3">Advanced Settings</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Structure Influence:</span>
                    <div className="text-white font-medium">{Math.round((editedSchema.structure_influence || 0.75) * 100)}%</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Style Consistency:</span>
                    <div className="text-white font-medium">{Math.round((editedSchema.output?.style_consistency || 0.8) * 100)}%</div>
                  </div>
                  <div>
                    <span className="text-gray-400">Resolution:</span>
                    <div className="text-white font-medium">{editedSchema.output?.resolution || '1024x1024'}</div>
                  </div>
                  <div>
                    <span className="text-gray-400">HDR:</span>
                    <div className="text-white font-medium">{editedSchema.output?.hdr ? 'Yes' : 'No'}</div>
                  </div>
                </div>
                
                {editedSchema.negative_prompt && (
                  <div className="mt-3">
                    <span className="text-gray-400 text-sm">Negative Prompt:</span>
                    <div className="text-white text-sm bg-black/30 rounded p-2 mt-1 border border-white/10">
                      {editedSchema.negative_prompt}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleApprove}
                disabled={isGenerating}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-3"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Generating Images...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Approve & Generate
                  </>
                )}
              </Button>
              
              <Button
                onClick={onEdit}
                disabled={isGenerating}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Settings
              </Button>
              
              <Button
                onClick={onCancel}
                disabled={isGenerating}
                variant="outline"
                className="bg-red-500/20 border-red-400/30 text-red-200 hover:bg-red-500/30"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}