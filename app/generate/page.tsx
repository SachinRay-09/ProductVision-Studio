'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProductCard } from '@/components/ProductCard';
import { ProgressTracker } from '@/components/ProgressTracker';
import { ImageGallery } from '@/components/ImageGallery';
import { Product, Job, HealthStatus } from '@/lib/types';
import { Camera, Sparkles, AlertCircle, CheckCircle2, History, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';

const DEMO_PRODUCTS: Product[] = [
  {
    id: 'watch-1',
    name: 'Premium Leather Watch',
    description: 'Luxury timepiece with Italian leather strap',
    category: 'Luxury',
    style: 'minimalist',
  },
  {
    id: 'tea-1',
    name: 'Organic Green Tea',
    description: 'Premium loose leaf tea from Japan',
    category: 'Food & Beverage',
    style: 'casual',
  },
  {
    id: 'sunglasses-1',
    name: 'Designer Sunglasses',
    description: 'Polarized lenses with titanium frame',
    category: 'Fashion',
    style: 'luxury',
  },
];

export default function GeneratePage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Check health on mount
  useEffect(() => {
    checkHealth();
  }, []);

  // Poll job status
  useEffect(() => {
    if (!jobId || !isGenerating) return;

    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/jobs/${jobId}`);
        const jobData: Job = response.data;
        setJob(jobData);

        if (jobData.status === 'complete' || jobData.status === 'error') {
          setIsGenerating(false);
          clearInterval(interval);
        }
      } catch (error) {
        console.error('Failed to fetch job:', error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId, isGenerating]);

  const checkHealth = async () => {
    try {
      const response = await axios.get('/api/health');
      setHealth(response.data);
    } catch (error) {
      console.error('Health check failed:', error);
      setHealth({ ollama: false, comfyui: false, timestamp: Date.now() });
    }
  };

  const manualCheckHealth = async () => {
    setHealth(null); // Show loading state
    await checkHealth();
  };

  const startGeneration = async () => {
    setIsGenerating(true);
    setLoadingMessage('🧠 Planning with Gemma 3...');

    try {
      const response = await axios.post('/api/generate', {
        products: DEMO_PRODUCTS,
      });

      setJobId(response.data.jobId);
      setLoadingMessage('🖼️ Loading FIBO...');
      
      setTimeout(() => {
        setLoadingMessage('📸 Generating images...');
      }, 3000);
    } catch (error) {
      console.error('Generation failed:', error);
      setIsGenerating(false);
      setLoadingMessage('');
    }
  };

  const isSystemReady = health?.ollama && health?.comfyui;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <Link href="/" className="flex items-center gap-2">
            <Camera className="w-8 h-8 text-white" />
            <h1 className="text-2xl font-bold text-white">ProductVision Studio</h1>
          </Link>
          
          {/* Health Status & History Button */}
          <div className="flex items-center gap-4">
            <Link href="/history">
              <Button variant="outline" className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20">
                <History className="w-4 h-4" />
                History
              </Button>
            </Link>
            <div className="flex items-center gap-2 backdrop-blur-md bg-white/10 border border-white/20 rounded-lg px-4 py-2">
              {isSystemReady ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <span className="text-white text-sm">System Ready</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                  <span className="text-white text-sm">
                    {!health?.ollama && 'Ollama offline'}
                    {!health?.comfyui && !health?.ollama && ' & '}
                    {!health?.comfyui && 'ComfyUI offline'}
                  </span>
                </>
              )}
            </div>
          </div>
        </motion.header>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-12"
        >
          <h2 className="text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <Sparkles className="w-12 h-12 text-yellow-300" />
            AI Product Photography
          </h2>
          <p className="text-xl text-gray-100">
            Generate 12 professional HDR images with one click
          </p>
        </motion.div>

        {/* Product Cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          {DEMO_PRODUCTS.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>

        {/* Mega Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col items-center gap-4 mb-12"
        >
          <Button
            size="lg"
            onClick={startGeneration}
            disabled={!isSystemReady || isGenerating}
            className="text-2xl px-16 py-10 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? loadingMessage : '🚀 Generate All 12 Variations'}
          </Button>
          
          <div className="text-white text-lg">or</div>
          
          <Link href="/custom-generate">
            <Button
              size="lg"
              disabled={!isSystemReady}
              className="text-xl px-12 py-6 bg-gradient-to-r from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600 text-white font-bold shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed gap-3"
            >
              <Sparkles className="w-6 h-6" />
              Custom Generate
            </Button>
          </Link>
        </motion.div>

        {/* Progress Tracker */}
        {isGenerating && job && (
          <div className="mb-12">
            <ProgressTracker
              progress={job.progress}
              status={job.currentPhase || 'Processing...'}
              eta={job.eta}
              imagesGenerated={job.images.length}
              totalImages={36} // 3 products × 12 variations (4 angles × 3 lighting)
            />
          </div>
        )}

        {/* View Results Button */}
        {job && job.status === 'complete' && job.images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-8"
          >
            <Link href={`/results/${jobId}`}>
              <Button
                size="lg"
                className="text-xl px-12 py-6 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white font-bold shadow-2xl gap-3"
              >
                <ExternalLink className="w-6 h-6" />
                View Full Results Gallery
              </Button>
            </Link>
          </motion.div>
        )}

        {/* Results Preview Gallery */}
        {job && job.images.length > 0 && (
          <div className="mb-8">
            <ImageGallery images={job.images} />
          </div>
        )}

        {/* System Status Bar - Always Visible */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`backdrop-blur-md border rounded-lg p-6 text-white ${
            isSystemReady 
              ? 'bg-green-500/20 border-green-400/30' 
              : 'bg-red-500/20 border-red-400/30'
          }`}
        >
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            {isSystemReady ? (
              <>
                <CheckCircle2 className="w-6 h-6 text-green-400" />
                System Ready
              </>
            ) : (
              <>
                <AlertCircle className="w-6 h-6 text-yellow-400" />
                System Status
              </>
            )}
          </h3>
          
          <div className="space-y-4">
            {/* Ollama Status */}
            <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-black/20">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">Ollama (Gemma 3 AI)</span>
                  {health?.ollama ? (
                    <Badge className="bg-green-500 text-white border-0">✅ Connected</Badge>
                  ) : (
                    <Badge className="bg-red-500 text-white border-0">❌ Offline</Badge>
                  )}
                </div>
                {!health?.ollama && (
                  <div className="text-sm text-gray-300">
                    <p className="mb-1">Start Ollama with:</p>
                    <code className="bg-black/40 px-3 py-1.5 rounded block">ollama serve</code>
                  </div>
                )}
                {health?.ollama && (
                  <p className="text-sm text-green-300">Running at http://localhost:11434</p>
                )}
              </div>
            </div>

            {/* ComfyUI Status */}
            <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-black/20">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">ComfyUI (FIBO Image Generation)</span>
                  {health?.comfyui ? (
                    <Badge className="bg-green-500 text-white border-0">✅ Connected</Badge>
                  ) : (
                    <Badge className="bg-red-500 text-white border-0">❌ Offline</Badge>
                  )}
                </div>
                {!health?.comfyui && (
                  <div className="text-sm text-gray-300">
                    <p className="mb-1">Start ComfyUI with:</p>
                    <code className="bg-black/40 px-3 py-1.5 rounded block mb-1">cd D:\AI\ComfyUI_windows_portable\ComfyUI</code>
                    <code className="bg-black/40 px-3 py-1.5 rounded block">python main.py</code>
                  </div>
                )}
                {health?.comfyui && (
                  <p className="text-sm text-green-300">Running at http://localhost:8188</p>
                )}
              </div>
            </div>
          </div>

          {isSystemReady && (
            <div className="mt-4 p-3 bg-green-500/20 rounded-lg">
              <p className="text-green-200 text-sm">
                ✨ All systems operational! Ready to generate images.
              </p>
            </div>
          )}

          {/* Check Status Button */}
          <div className="mt-4 flex justify-center">
            <Button
              onClick={manualCheckHealth}
              disabled={health === null}
              variant="outline"
              className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              {health === null ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Checking...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Check Status
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
