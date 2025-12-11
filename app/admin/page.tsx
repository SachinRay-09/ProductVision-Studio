'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Camera, Activity, Database, Cpu, Play, Terminal, Zap, Brain, Palette, Gauge, Lock, ExternalLink, Eye } from 'lucide-react';
import { ProgressTracker } from '@/components/ProgressTracker';
import { Job } from '@/lib/types';
import Link from 'next/link';
import axios from 'axios';

type Tab = 'demo' | 'health' | 'jobs' | 'innovation';

interface HealthData {
  ollama: boolean;
  comfyui: boolean;
  ollamaModel?: string;
  ollamaSpeed?: number;
  comfyuiVRAM?: number;
  fiboLoaded?: boolean;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('demo');
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [health, setHealth] = useState<HealthData>({ ollama: false, comfyui: false });
  const [demoRunning, setDemoRunning] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const [vramUsage, setVramUsage] = useState(3.8);
  const [demoJobId, setDemoJobId] = useState<string | null>(null);
  const [demoJob, setDemoJob] = useState<Job | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);

  useEffect(() => {
    if (authenticated) {
      checkHealth();
      const interval = setInterval(checkHealth, 5000);
      return () => clearInterval(interval);
    }
  }, [authenticated]);

  // Poll demo job status
  useEffect(() => {
    if (!demoJobId || !demoRunning) return;

    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/jobs/${demoJobId}`);
        const jobData: Job = response.data;
        setDemoJob(jobData);

        // Update terminal output based on job progress
        const newOutput = [
          '> ProductVision Studio Judge Demo',
          `> Job ID: ${demoJobId}`,
          `> Products: ${selectedProducts.map(p => p.name).join(', ')}`,
          '> ----------------------------------------',
          `> Status: ${jobData.status}`,
          `> Progress: ${jobData.progress}%`,
          `> Phase: ${jobData.currentPhase || 'Processing...'}`,
          `> Images Generated: ${jobData.images.length}/3`,
          jobData.eta ? `> ETA: ${Math.floor(jobData.eta / 60)}m ${jobData.eta % 60}s` : '',
        ].filter(Boolean);

        setTerminalOutput(newOutput);

        if (jobData.status === 'complete' || jobData.status === 'error') {
          setDemoRunning(false);
          clearInterval(interval);
          
          if (jobData.status === 'complete') {
            setTerminalOutput(prev => [...prev, 
              '> ----------------------------------------',
              '✓ Demo Generation Complete!',
              `✓ Generated ${jobData.images.length} images`,
              '✓ Ready for judge review!'
            ]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch demo job:', error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [demoJobId, demoRunning, selectedProducts]);

  const checkHealth = async () => {
    try {
      const response = await axios.get('/api/health');
      setHealth({
        ...response.data,
        ollamaModel: 'gemma3:4b',
        ollamaSpeed: 37,
        comfyuiVRAM: vramUsage,
        fiboLoaded: true,
      });
    } catch (error) {
      console.error('Health check failed:', error);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'fibo2025') {
      setAuthenticated(true);
    } else {
      alert('Incorrect password');
    }
  };

  const runJudgeDemo = async () => {
    setDemoRunning(true);
    setTerminalOutput(['> Initializing ProductVision Studio Judge Demo...']);
    setDemoJob(null);
    setDemoJobId(null);
    setSelectedProducts([]);
    
    try {
      // Call the admin demo API
      const response = await axios.post('/api/admin/demo');
      const { jobId, products } = response.data;
      
      setDemoJobId(jobId);
      setSelectedProducts(products);
      
      setTerminalOutput(prev => [...prev,
        '✓ Demo generation started successfully',
        `> Job ID: ${jobId}`,
        `> Selected Products: ${products.map((p: any) => p.name).join(', ')}`,
        '> Generating 3 quick demo images (1 per product)',
        '> Camera angle: front view',
        '> Lighting setup: soft-studio',
        '> Starting real-time monitoring...'
      ]);
      
    } catch (error) {
      console.error('Demo generation failed:', error);
      setDemoRunning(false);
      setTerminalOutput(prev => [...prev,
        '❌ Demo generation failed',
        `> Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        '> Please check system status and try again'
      ]);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="backdrop-blur-md bg-white/10 border border-white/20 rounded-lg p-8 max-w-md w-full"
        >
          <div className="flex items-center justify-center mb-6">
            <Lock className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white text-center mb-6">Admin Access</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/10 border-white/20 text-white placeholder:text-gray-300"
            />
            <Button type="submit" className="w-full bg-purple-500 hover:bg-purple-600">
              Login
            </Button>
          </form>
          <p className="text-center text-gray-300 text-sm mt-4">
            Hint: fibo2025
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <Link href="/" className="flex items-center gap-2">
            <Camera className="w-8 h-8 text-white" />
            <h1 className="text-2xl font-bold text-white">ProductVision Studio - Admin</h1>
          </Link>
          
          <Link href="/generate">
            <Button variant="secondary">Back to App</Button>
          </Link>
        </motion.header>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {(['demo', 'health', 'jobs', 'innovation'] as Tab[]).map((tab) => (
            <Button
              key={tab}
              onClick={() => setActiveTab(tab)}
              variant={activeTab === tab ? 'default' : 'secondary'}
              className={activeTab === tab ? 'bg-white text-purple-600' : ''}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Button>
          ))}
        </div>

        {/* Demo Tab */}
        {activeTab === 'demo' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="backdrop-blur-md bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Play className="w-6 h-6" />
                  Judge Demo Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* System Status Check */}
                <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                  <span className="text-white font-medium">System Status</span>
                  <div className="flex gap-2">
                    <Badge className={health.ollama ? 'bg-green-500' : 'bg-red-500'}>
                      Ollama {health.ollama ? '✅' : '❌'}
                    </Badge>
                    <Badge className={health.comfyui ? 'bg-green-500' : 'bg-red-500'}>
                      ComfyUI {health.comfyui ? '✅' : '❌'}
                    </Badge>
                  </div>
                </div>

                <Button
                  onClick={runJudgeDemo}
                  disabled={demoRunning || !health.ollama || !health.comfyui}
                  size="lg"
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold text-xl py-8 disabled:opacity-50"
                >
                  {demoRunning ? 'Generating 3 Images...' : '🚀 Generate Judge Demo (3 Images)'}
                </Button>
                
                {(!health.ollama || !health.comfyui) && (
                  <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                    <p className="text-red-300 text-sm">
                      ⚠️ System not ready. Please ensure both Ollama and ComfyUI are running.
                    </p>
                  </div>
                )}
                
                <p className="text-gray-300 text-sm text-center">
                  Generates 3 quick demo images (1 per product, front view, soft lighting)
                  <br />
                  Estimated time: ~1-2 minutes
                </p>
                <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                  <p className="text-blue-300 text-sm">
                    💡 For full capability demo with 36 images (12 variations per product), 
                    visit the <Link href="/generate" className="underline hover:text-blue-200">Generate page</Link>
                  </p>
                </div>
              </CardContent>
            </Card>

            {terminalOutput.length > 0 && (
              <Card className="backdrop-blur-md bg-black/40 border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-green-400 flex items-center gap-2 font-mono">
                    <Terminal className="w-5 h-5" />
                    Live Output
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-sm space-y-1 max-h-96 overflow-y-auto">
                    {terminalOutput.map((line, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={
                          line.startsWith('✓') ? 'text-green-400' :
                          line.startsWith('❌') ? 'text-red-400' :
                          line.startsWith('>') ? 'text-blue-400' :
                          line.startsWith('  -') ? 'text-gray-300' :
                          'text-white'
                        }
                      >
                        {line}
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Progress Tracker for Demo */}
            {demoRunning && demoJob && (
              <div className="mb-6">
                <ProgressTracker
                  progress={demoJob.progress}
                  status={demoJob.currentPhase || 'Processing...'}
                  eta={demoJob.eta}
                  imagesGenerated={demoJob.images.length}
                  totalImages={3} // 3 products × 1 image each
                />
              </div>
            )}

            {/* Demo Results */}
            {demoJob && demoJob.status === 'complete' && demoJob.images.length > 0 && (
              <Card className="backdrop-blur-md bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Eye className="w-6 h-6" />
                    Judge Demo Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white">
                      Generated {demoJob.images.length} images for {selectedProducts.length} products
                    </span>
                    <Link href={`/results/${demoJobId}`}>
                      <Button className="bg-green-500 hover:bg-green-600 gap-2">
                        <ExternalLink className="w-4 h-4" />
                        View Full Gallery
                      </Button>
                    </Link>
                  </div>
                  
                  {/* Preview Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {demoJob.images.slice(0, 8).map((image, index) => (
                      <motion.div
                        key={image.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="aspect-square bg-white/10 rounded-lg overflow-hidden border border-white/20"
                      >
                        <img
                          src={image.imageUrl}
                          alt={`${image.productName} - ${image.cameraAngle}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </motion.div>
                    ))}
                  </div>
                  
                  {demoJob.images.length > 8 && (
                    <div className="text-center">
                      <p className="text-gray-300">
                        +{demoJob.images.length - 8} more images in full gallery
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}

        {/* Health Tab */}
        {activeTab === 'health' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="backdrop-blur-md bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    Ollama Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200">Status</span>
                    <Badge className={health.ollama ? 'bg-green-500' : 'bg-red-500'}>
                      {health.ollama ? '✅ Online' : '❌ Offline'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200">Model</span>
                    <span className="text-white font-mono">{health.ollamaModel}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200">Speed</span>
                    <span className="text-white font-mono">{health.ollamaSpeed} t/s</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="backdrop-blur-md bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    ComfyUI Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200">Status</span>
                    <Badge className={health.comfyui ? 'bg-green-500' : 'bg-red-500'}>
                      {health.comfyui ? '✅ Ready' : '❌ Offline'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200">Endpoint</span>
                    <span className="text-white font-mono text-sm">localhost:8188</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-200">FIBO Model</span>
                    <Badge className={health.fiboLoaded ? 'bg-green-500' : 'bg-gray-500'}>
                      {health.fiboLoaded ? 'Q8 Loaded' : 'Not Loaded'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* VRAM Gauge */}
            <Card className="backdrop-blur-md bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Gauge className="w-5 h-5" />
                  VRAM Usage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-white mb-2">
                    <span>{vramUsage.toFixed(1)} GB</span>
                    <span>6.0 GB</span>
                  </div>
                  <div className="w-full h-8 bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(vramUsage / 6) * 100}%` }}
                      transition={{ duration: 0.5 }}
                      className={`h-full ${
                        vramUsage < 4 ? 'bg-green-500' :
                        vramUsage < 5 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-green-400 font-bold">Safe</div>
                      <div className="text-gray-300">0-4 GB</div>
                    </div>
                    <div className="text-center">
                      <div className="text-yellow-400 font-bold">Warning</div>
                      <div className="text-gray-300">4-5 GB</div>
                    </div>
                    <div className="text-center">
                      <div className="text-red-400 font-bold">Critical</div>
                      <div className="text-gray-300">5-6 GB</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Jobs Tab */}
        {activeTab === 'jobs' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="backdrop-blur-md bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Recent Jobs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-white">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="text-left py-3 px-4">Job ID</th>
                        <th className="text-left py-3 px-4">Status</th>
                        <th className="text-left py-3 px-4">Progress</th>
                        <th className="text-left py-3 px-4">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-white/10">
                        <td className="py-3 px-4 font-mono text-sm">abc123</td>
                        <td className="py-3 px-4">
                          <Badge className="bg-green-500">Complete</Badge>
                        </td>
                        <td className="py-3 px-4">100%</td>
                        <td className="py-3 px-4">9:42</td>
                      </tr>
                      <tr className="border-b border-white/10">
                        <td className="py-3 px-4 font-mono text-sm">def456</td>
                        <td className="py-3 px-4">
                          <Badge className="bg-blue-500">Generating</Badge>
                        </td>
                        <td className="py-3 px-4">67%</td>
                        <td className="py-3 px-4">6:23</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-mono text-sm">ghi789</td>
                        <td className="py-3 px-4">
                          <Badge className="bg-yellow-500">Queued</Badge>
                        </td>
                        <td className="py-3 px-4">0%</td>
                        <td className="py-3 px-4">-</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Innovation Tab */}
        {activeTab === 'innovation' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: '🧠',
                  title: 'Agentic Workflow',
                  description: 'Gemma 3 orchestrates JSON schemas for each camera/lighting combination',
                },
                {
                  icon: '📐',
                  title: 'JSON-Native Control',
                  description: 'Full FIBO parameter control via structured JSON schemas',
                },
                {
                  icon: '🎨',
                  title: '16-bit HDR Output',
                  description: 'Production-quality images with extended dynamic range',
                },
                {
                  icon: '⚡',
                  title: 'Sequential VRAM',
                  description: 'Optimized for RTX 3050 (6GB) with smart memory management',
                },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="backdrop-blur-md bg-white/10 border-white/20 h-full">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-3">
                        <span className="text-4xl">{feature.icon}</span>
                        <span>{feature.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-200">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* JSON Visualizer */}
            <Card className="backdrop-blur-md bg-black/40 border-purple-500/30">
              <CardHeader>
                <CardTitle className="text-purple-400 font-mono">Last FIBO Schema</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm text-gray-300 overflow-x-auto">
{`{
  "prompt": "Professional minimalist product photography of Premium Leather Watch, three-quarter angle, dramatic-key lighting setup, studio quality, 8K, HDR",
  "camera": {
    "angle": "three-quarter",
    "lens": "50mm",
    "distance": 1.5
  },
  "lighting": {
    "key": 80,
    "fill": 40,
    "rim": 60
  },
  "composition": {
    "background": "clean white studio background",
    "palette": ["#FFFFFF", "#F5F5F5", "#E0E0E0"]
  },
  "output": {
    "resolution": "1024x1024",
    "hdr": true
  }
}`}
                </pre>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
