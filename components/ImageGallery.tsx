'use client';

import { GeneratedImage } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImageGalleryProps {
  images: GeneratedImage[];
}

export function ImageGallery({ images }: ImageGalleryProps) {
  if (images.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <h2 className="text-3xl font-bold text-white">Generated Images</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="backdrop-blur-md bg-white/10 border-white/20 overflow-hidden hover:shadow-2xl transition-all group">
              <div className="relative aspect-square bg-gray-800">
                <img
                  src={image.imageUrl}
                  alt={`${image.productName} - ${image.cameraAngle}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback placeholder
                    e.currentTarget.src = `https://placehold.co/400x400/1e293b/white?text=${encodeURIComponent(image.productName)}`;
                  }}
                />
                
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button size="sm" variant="secondary" className="gap-2">
                    <Eye className="w-4 h-4" />
                    View
                  </Button>
                  <Button size="sm" variant="secondary" className="gap-2">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <h3 className="font-semibold text-white text-sm mb-2">
                  {image.productName}
                </h3>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-xs bg-blue-500/20 text-blue-200 border-blue-400/30">
                    {image.cameraAngle}
                  </Badge>
                  <Badge variant="outline" className="text-xs bg-purple-500/20 text-purple-200 border-purple-400/30">
                    {image.lighting}
                  </Badge>
                  <Badge variant="outline" className="text-xs bg-green-500/20 text-green-200 border-green-400/30">
                    HDR
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
