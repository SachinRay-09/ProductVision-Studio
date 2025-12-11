'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, X, Image as ImageIcon, Eye, RotateCcw } from 'lucide-react';

interface ReferenceImageUploadProps {
  onImageUpload: (imageData: string | null) => void;
  currentImage?: string | null;
}

export function ReferenceImageUpload({ onImageUpload, currentImage }: ReferenceImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      alert('Image size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onImageUpload(result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    onImageUpload(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Reference Image</h3>
          <p className="text-sm text-gray-300">Upload a reference image to guide the generation style</p>
        </div>
        <Badge variant="outline" className="bg-purple-500/20 text-purple-200 border-purple-400/30">
          Optional
        </Badge>
      </div>

      {!currentImage ? (
        <div className="relative">
          <Card
            className={`border-2 border-dashed transition-all duration-300 ${
              dragActive
                ? 'border-purple-400 bg-purple-500/20'
                : 'border-white/30 bg-white/5 hover:bg-white/10 hover:border-white/40'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="p-8 text-center relative">
              <motion.div
                animate={dragActive ? { scale: 1.1 } : { scale: 1 }}
                className="mx-auto mb-4"
              >
                <Upload className={`w-12 h-12 mx-auto ${dragActive ? 'text-purple-400' : 'text-gray-400'}`} />
              </motion.div>
              
              <h4 className="text-lg font-medium text-white mb-2">
                {dragActive ? 'Drop your image here' : 'Upload Reference Image'}
              </h4>
              
              <p className="text-sm text-gray-300 mb-4">
                Drag and drop an image, or click to browse
              </p>
              
              <div className="space-y-2 text-xs text-gray-400 mb-4">
                <p>Supported: JPG, PNG, WebP</p>
                <p>Max size: 10MB</p>
                <p>Recommended: High quality product photos</p>
              </div>

              <Button
                type="button"
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => document.getElementById('reference-image-input')?.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                Choose File
              </Button>
            </div>
          </Card>
          
          <input
            id="reference-image-input"
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />
        </div>
      ) : (
        <Card className="bg-white/10 border-white/20">
          <div className="p-4">
            <div className="flex items-start gap-4">
              <div className="relative group flex-shrink-0">
                <img
                  src={currentImage}
                  alt="Reference"
                  className="w-24 h-24 object-cover rounded-lg border border-white/20"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setPreviewOpen(true)}
                    className="text-white hover:bg-white/20"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-white">Reference Image Uploaded</h4>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewOpen(true)}
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={removeImage}
                      className="bg-red-500/20 border-red-400/30 text-red-200 hover:bg-red-500/30"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
                
                <p className="text-sm text-gray-300 mb-3">
                  This image will guide the style, composition, and lighting of your generated photos.
                </p>
                
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-green-500/20 text-green-200 border-green-400/30">
                    ✓ Style Reference
                  </Badge>
                  <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30">
                    ✓ Composition Guide
                  </Badge>
                  <Badge className="bg-purple-500/20 text-purple-200 border-purple-400/30">
                    ✓ Lighting Reference
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Full Screen Preview Modal */}
      <AnimatePresence>
        {previewOpen && currentImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setPreviewOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                onClick={() => setPreviewOpen(false)}
                className="absolute -top-12 right-0 bg-white/10 hover:bg-white/20"
                size="icon"
              >
                <X className="w-6 h-6" />
              </Button>
              
              <img
                src={currentImage}
                alt="Reference Preview"
                className="w-full h-auto rounded-lg shadow-2xl"
              />
              
              <div className="mt-4 backdrop-blur-md bg-white/10 border border-white/20 rounded-lg p-4">
                <h3 className="text-xl font-bold text-white mb-2">Reference Image Analysis</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-semibold text-gray-300">Style Influence:</span>
                    <p className="text-white">Composition, angles, and framing will be analyzed</p>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-300">Lighting Guide:</span>
                    <p className="text-white">Lighting direction and quality will be referenced</p>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-300">Color Harmony:</span>
                    <p className="text-white">Color palette will complement the reference</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}