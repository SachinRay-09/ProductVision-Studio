'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Job } from '@/lib/types';
import { Camera, History, ExternalLink, Clock, Image as ImageIcon, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';

export default function HistoryPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const response = await axios.get('/api/jobs');
      setJobs(response.data.sort((a: Job, b: Job) => {
        // Sort by job ID (which contains timestamp) descending
        return b.id.localeCompare(a.id);
      }));
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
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

  const formatDate = (jobId: string) => {
    // Extract timestamp from job ID (format: job_TIMESTAMP_randomstring)
    const match = jobId.match(/job_(\d+)_/);
    if (match) {
      const timestamp = parseInt(match[1]);
      return new Date(timestamp).toLocaleString();
    }
    return 'Unknown date';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'generating':
      case 'planning':
      case 'queued':
        return <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-500/20 text-green-200 border-green-400/30';
      case 'generating':
      case 'planning':
        return 'bg-blue-500/20 text-blue-200 border-blue-400/30';
      case 'queued':
        return 'bg-yellow-500/20 text-yellow-200 border-yellow-400/30';
      case 'error':
        return 'bg-red-500/20 text-red-200 border-red-400/30';
      default:
        return 'bg-gray-500/20 text-gray-200 border-gray-400/30';
    }
  };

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
          
          <div className="flex items-center gap-3">
            <Button 
              onClick={async () => {
                try {
                  const response = await axios.post('/api/recover-jobs');
                  if (response.data.success) {
                    alert(`Recovery complete! Updated ${response.data.updatedJobs} jobs.`);
                    loadJobs(); // Reload jobs
                  }
                } catch (error) {
                  console.error('Recovery failed:', error);
                  alert('Recovery failed. Check console for details.');
                }
              }}
              className="gap-2 bg-green-500/20 border-green-400/30 text-green-200 hover:bg-green-500/30"
            >
              🔄 Recover Jobs
            </Button>
            <Link href="/generate">
              <Button className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20">
                Generate New
              </Button>
            </Link>
          </div>
        </motion.header>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-12"
        >
          <h2 className="text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <History className="w-12 h-12 text-yellow-300" />
            Generation History
          </h2>
          <p className="text-xl text-gray-100">
            View all your generated image batches
          </p>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && jobs.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-lg p-12 max-w-md mx-auto">
              <ImageIcon className="w-16 h-16 text-white/50 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">No generations yet</h3>
              <p className="text-gray-200 mb-6">
                Start generating your first batch of product images
              </p>
              <Link href="/generate">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                  Generate Images
                </Button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Jobs Grid */}
        {!loading && jobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {jobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Card className="backdrop-blur-md bg-white/10 border-white/20 hover:bg-white/15 transition-all group">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(job.status)}
                        <span className="text-sm">Batch #{job.id.slice(-8)}</span>
                      </div>
                      <Badge variant="outline" className={`text-xs ${getStatusColor(job.status)}`}>
                        {job.status}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Preview Grid */}
                    {job.images.length > 0 && (
                      <div className="grid grid-cols-4 gap-1 mb-4">
                        {job.images.slice(0, 8).map((img, i) => (
                          <div key={i} className="aspect-square bg-gray-800 rounded overflow-hidden">
                            <img
                              src={convertImageUrl(img.imageUrl)}
                              alt={`Preview ${i + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = 'https://placehold.co/100x100/1e293b/white?text=IMG';
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Stats */}
                    <div className="space-y-2 text-sm text-gray-200">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        <span>{job.images.length} images generated</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(job.id)}</span>
                      </div>
                      {job.currentPhase && (
                        <div className="text-xs text-gray-300 italic">
                          {job.currentPhase}
                        </div>
                      )}
                    </div>

                    {/* View Button */}
                    {job.status === 'complete' && job.images.length > 0 && (
                      <Link href={`/results/${job.id}`}>
                        <Button className="w-full gap-2 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white">
                          <ExternalLink className="w-4 h-4" />
                          View Results
                        </Button>
                      </Link>
                    )}

                    {/* Progress Bar for In-Progress Jobs */}
                    {job.status !== 'complete' && job.status !== 'error' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-gray-300">
                          <span>Progress</span>
                          <span>{job.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all"
                            style={{ width: `${job.progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
