'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Job, GeneratedImage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Camera, ArrowLeft, Download, Eye, Share2, RefreshCw, X, History } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import JSZip from 'jszip';

export default function ResultsPage() {
  const params = useParams();
  const jobId = params.jobId as string;
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  useEffect(() => {
    if (!jobId) return;

    const fetchJob = async () => {
      try {
        const response = await axios.get(`/api/jobs/${jobId}`);
        setJob(response.data);
      } catch (error) {
        console.error('Failed to fetch job:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  const downloadImage = async (imageUrl: string, filename: string) => {
    try {
      console.log('Downloading image from:', imageUrl);
      
      // If URL is from ComfyUI direct (localhost:8188), convert to our API endpoint
      let fetchUrl = imageUrl;
      if (imageUrl.includes('localhost:8188') || imageUrl.includes('127.0.0.1:8188')) {
        // Extract filename from ComfyUI URL
        const urlParams = new URLSearchParams(imageUrl.split('?')[1]);
        const comfyFilename = urlParams.get('filename');
        if (comfyFilename) {
          fetchUrl = `/api/images/${comfyFilename}`;
          console.log('Converted to API endpoint:', fetchUrl);
        }
      }
      
      const response = await fetch(fetchUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('Downloaded file is empty');
      }
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);
      
      console.log('Download successful:', filename);
    } catch (error) {
      console.error('Download failed:', error);
      alert(`Failed to download image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const downloadAll = async () => {
    if (!job) return;
    setDownloadingAll(true);
    
    try {
      const zip = new JSZip();
      
      // Fetch all images and add to ZIP
      for (let i = 0; i < job.images.length; i++) {
        const image = job.images[i];
        const filename = `${image.productName.replace(/\s+/g, '_')}_${image.cameraAngle}_${image.lighting}.png`;
        
        try {
          // Convert ComfyUI URLs to API endpoint
          let fetchUrl = image.imageUrl;
          if (fetchUrl.includes('localhost:8188') || fetchUrl.includes('127.0.0.1:8188')) {
            const urlParams = new URLSearchParams(fetchUrl.split('?')[1]);
            const comfyFilename = urlParams.get('filename');
            if (comfyFilename) {
              fetchUrl = `/api/images/${comfyFilename}`;
            }
          }
          
          const response = await fetch(fetchUrl);
          const blob = await response.blob();
          zip.file(filename, blob);
        } catch (error) {
          console.error(`Failed to fetch image ${i + 1}:`, error);
        }
      }
      
      // Generate ZIP file
      const zipBlob = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });
      
      // Download ZIP file
      const url = window.URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ProductVision_${jobId.slice(0, 8)}_${job.images.length}_images.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      alert(`Successfully created ZIP with ${job.images.length} images!`);
    } catch (error) {
      console.error('ZIP creation failed:', error);
      alert('Failed to create ZIP file');
    } finally {
      setDownloadingAll(false);
    }
  };

  const convertImageUrl = (imageUrl: string): string => {
    // Convert ComfyUI URLs to our API endpoint for display
    if (imageUrl.includes('localhost:8188') || imageUrl.includes('127.0.0.1:8188')) {
      const urlParams = new URLSearchParams(imageUrl.split('?')[1]);
      const comfyFilename = urlParams.get('filename');
      if (comfyFilename) {
        return `/api/images/${comfyFilename}`;
      }
    }
    return imageUrl;
  };

  const shareResults = () => {
    if (navigator.share) {
      navigator.share({
        title: 'ProductVision Studio Results',
        text: `Check out my AI-generated product photos! ${job?.images.length} images`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-white text-2xl font-semibold">Loading results...</div>
        </motion.div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="text-white text-2xl font-semibold mb-4">Job not found</div>
          <Link href="/generate">
            <Button variant="secondary">Back to Generate</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const completionDate = new Date().toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
        >
          <Link href="/generate" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Camera className="w-8 h-8 text-white" />
            <h1 className="text-2xl font-bold text-white">ProductVision Studio</h1>
          </Link>
          
          <div className="flex flex-wrap gap-3">
            <Link href="/history">
              <Button variant="secondary" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
            <Link href="/history">
              <Button variant="secondary" className="gap-2">
                <History className="w-4 h-4" />
                History
              </Button>
            </Link>
            <Button onClick={shareResults} variant="secondary" className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
            <Button onClick={downloadAll} disabled={downloadingAll} className="gap-2 bg-green-500 hover:bg-green-600">
              <Download className="w-4 h-4" />
              {downloadingAll ? 'Downloading...' : 'Download ZIP'}
            </Button>
            <Link href="/generate">
              <Button className="gap-2 bg-purple-500 hover:bg-purple-600">
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </Button>
            </Link>
          </div>
        </motion.header>

        {/* Job Info Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-md bg-white/10 border border-white/20 rounded-lg p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-white">Job #{jobId.slice(0, 8)}</h2>
                <Badge className="bg-green-500 text-white border-0">
                  ✓ Complete
                </Badge>
              </div>
              <p className="text-gray-200">{completionDate} • Completed in {job.eta ? Math.floor((480 - job.eta) / 60) : 9}:{job.eta ? (480 - job.eta) % 60 : 42}</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-white">{job.images.length}</div>
              <div className="text-gray-200">Images Generated</div>
            </div>
          </div>
        </motion.div>

        {/* Grouped Images by Product */}
        {(() => {
          // Group images by product name
          const groupedImages = job.images.reduce((acc, image) => {
            if (!acc[image.productName]) {
              acc[image.productName] = [];
            }
            acc[image.productName].push(image);
            return acc;
          }, {} as Record<string, GeneratedImage[]>);

          return Object.entries(groupedImages).map(([productName, images], groupIndex) => (
            <div key={productName} className="mb-12">
              {/* Product Section Header */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: groupIndex * 0.1 }}
                className="mb-6"
              >
                <h3 className="text-3xl font-bold text-white mb-2">{productName}</h3>
                <p className="text-gray-200">{images.length} variations</p>
              </motion.div>

              {/* Images Grid for this product */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:columns-4 gap-4">
                {images.map((image, index) => (
                  <motion.div
                    key={image.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (groupIndex * 0.3) + (index * 0.05) }}
                  >
                    <Card className="backdrop-blur-md bg-white/10 border-white/20 overflow-hidden group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
                      <div className="relative aspect-square bg-gray-900">
                        {/* HDR Badge - Top Left */}
                        <div className="absolute top-2 left-2 z-10">
                          <Badge className="bg-green-500/90 text-white border-0 shadow-lg">
                            HDR
                          </Badge>
                        </div>

                        <img
                          src={convertImageUrl(image.imageUrl)}
                          alt={`${image.productName} - ${image.cameraAngle}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = `https://placehold.co/1024x1024/1e293b/white?text=${encodeURIComponent(image.productName)}`;
                          }}
                        />
                        
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                          <div className="text-white mb-3">
                            <h3 className="font-bold text-lg mb-1">
                              {image.cameraAngle.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Shot
                            </h3>
                            <p className="text-sm text-gray-300">
                              {image.fiboSchema.camera?.lens || '50mm'} • {image.lighting.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                            </p>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedImage(image);
                              }}
                              className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-sm border-white/30"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                            <Button 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                const filename = `${image.productName.replace(/\s+/g, '_')}_${image.cameraAngle}_${image.lighting}.png`;
                                downloadImage(image.imageUrl, filename);
                              }}
                              className="flex-1 bg-blue-500 hover:bg-blue-600"
                            >
                              <Download className="w-4 h-4 mr-2" />
                              PNG
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      {/* Metadata Footer */}
                      <div className="p-4">
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Badge variant="outline" className="text-xs bg-blue-500/20 text-blue-200 border-blue-400/30">
                            {image.cameraAngle}
                          </Badge>
                          <Badge variant="outline" className="text-xs bg-purple-500/20 text-purple-200 border-purple-400/30">
                            {image.lighting}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-300">
                          Generated in ~45s
                        </p>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          ));
        })()}

        {/* Fullscreen Preview Modal */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedImage(null)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="relative max-w-6xl w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <Button
                  onClick={() => setSelectedImage(null)}
                  className="absolute -top-12 right-0 bg-white/10 hover:bg-white/20"
                  size="icon"
                >
                  <X className="w-6 h-6" />
                </Button>
                
                <img
                  src={convertImageUrl(selectedImage.imageUrl)}
                  alt={selectedImage.productName}
                  className="w-full h-auto rounded-lg shadow-2xl"
                />
                
                <div className="mt-4 backdrop-blur-md bg-white/10 border border-white/20 rounded-lg p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{selectedImage.productName}</h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge className="bg-blue-500">
                      {selectedImage.cameraAngle}
                    </Badge>
                    <Badge className="bg-purple-500">
                      {selectedImage.lighting}
                    </Badge>
                    <Badge className="bg-green-500">
                      {selectedImage.fiboSchema?.camera?.lens || '50mm'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-200">
                    <div>
                      <span className="font-semibold">Resolution:</span> {selectedImage.fiboSchema?.output?.resolution || '1024x1024'}
                    </div>
                    <div>
                      <span className="font-semibold">HDR:</span> {selectedImage.fiboSchema?.output?.hdr ? 'Yes' : 'No'}
                    </div>
                    <div>
                      <span className="font-semibold">Distance:</span> {selectedImage.fiboSchema?.camera?.distance || 1.5}m
                    </div>
                    <div>
                      <span className="font-semibold">Background:</span> {selectedImage.fiboSchema?.composition?.background || 'Studio'}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
