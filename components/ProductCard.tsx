'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/lib/types';
import { motion } from 'framer-motion';
import { Camera, Lightbulb, Image } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  stats?: string;
}

export function ProductCard({ product, stats = '4 angles × 3 lights = 12 images' }: ProductCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <Card className="backdrop-blur-md bg-white/10 border-white/20 hover:shadow-xl transition-all cursor-pointer">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-xl font-bold text-white">{product.name}</CardTitle>
            <Image className="w-6 h-6 text-purple-300" />
          </div>
          <p className="text-sm text-gray-300 mt-2">{product.description}</p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge className="bg-blue-500/80 text-white border-0">
              {product.category}
            </Badge>
            <Badge className="bg-purple-500/80 text-white border-0">
              {product.style}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-200">
            <div className="flex items-center gap-1">
              <Camera className="w-4 h-4" />
              <span>4 angles</span>
            </div>
            <div className="flex items-center gap-1">
              <Lightbulb className="w-4 h-4" />
              <span>3 lights</span>
            </div>
          </div>
          
          <Badge className="bg-green-500/80 text-white border-0 mt-4">
            {stats}
          </Badge>
        </CardContent>
      </Card>
    </motion.div>
  );
}
