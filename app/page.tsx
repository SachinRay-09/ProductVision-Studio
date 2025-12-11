'use client';

import { motion } from 'framer-motion';
import { GradientButton } from '@/components/ui/GradientButton';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { Sparkles, Zap, Camera, History, ArrowRight, Star, Users, Clock } from 'lucide-react';
import Link from 'next/link';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { useState, useEffect } from 'react';

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const features = [
    {
      title: 'AI-Powered Planning',
      description: 'Gemma 3:4B creates optimal camera angles, lighting setups, and composition schemas for professional results',
      icon: <Sparkles className="w-8 h-8" />,
      color: 'from-blue-500 to-cyan-500',
      stats: '99.9% accuracy'
    },
    {
      title: 'Studio-Grade Quality',
      description: 'HDR images with professional lighting, perfect composition, and commercial-ready output quality',
      icon: <Camera className="w-8 h-8" />,
      color: 'from-purple-500 to-pink-500',
      stats: '4K+ resolution'
    },
    {
      title: 'Lightning Fast',
      description: 'Generate 12 professional variations in minutes, not hours. Batch processing with intelligent optimization',
      icon: <Zap className="w-8 h-8" />,
      color: 'from-emerald-500 to-teal-500',
      stats: '< 5min average'
    }
  ];

  const stats = [
    { label: 'Images Generated', value: '50K+', icon: <Camera className="w-5 h-5" /> },
    { label: 'Happy Users', value: '2.5K+', icon: <Users className="w-5 h-5" /> },
    { label: 'Time Saved', value: '10K hrs', icon: <Clock className="w-5 h-5" /> },
    { label: 'Success Rate', value: '99.9%', icon: <Star className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4">
        <div className="container mx-auto text-center max-w-6xl">
          {/* Hero Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white/80 text-sm"
            >
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Powered by Gemma 3:4B & FIBO AI
            </motion.div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
                <span className="gradient-text">AI Product</span>
                <br />
                <span className="text-white">Photography</span>
                <motion.span
                  animate={{ rotate: prefersReducedMotion ? 0 : [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="inline-block ml-4"
                >
                  ✨
                </motion.span>
              </h1>
              <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed">
                Generate 12 professional HDR product images with perfect lighting, 
                composition, and studio-quality results in under 5 minutes
              </p>
            </div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link href="/custom-generate">
                <GradientButton 
                  size="lg" 
                  className="text-lg px-8 py-4 shadow-2xl"
                  icon={<Sparkles className="w-5 h-5" />}
                >
                  Start Creating
                  <ArrowRight className="w-5 h-5 ml-2" />
                </GradientButton>
              </Link>
              
              <Link href="/history">
                <motion.button
                  whileHover={{ scale: prefersReducedMotion ? 1 : 1.05 }}
                  whileTap={{ scale: prefersReducedMotion ? 1 : 0.95 }}
                  className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white font-semibold hover:bg-white/20 transition-all flex items-center gap-2"
                >
                  <History className="w-5 h-5" />
                  View Gallery
                </motion.button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-16"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="p-2 bg-white/10 rounded-lg">
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-white/60">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Floating Elements */}
        {!prefersReducedMotion && isClient && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 8 }).map((_, i) => {
              const randomX = Math.random() * (window?.innerWidth || 1920);
              const randomY = Math.random() * (window?.innerHeight || 1080);
              const randomDuration = Math.random() * 3 + 2;
              const randomDelay = Math.random() * 2;
              
              return (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-white/20 rounded-full"
                  initial={{
                    x: randomX,
                    y: randomY,
                  }}
                  animate={{
                    y: [null, -20, null],
                    opacity: [0.2, 0.8, 0.2],
                  }}
                  transition={{
                    duration: randomDuration,
                    repeat: Infinity,
                    delay: randomDelay,
                  }}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Why Choose <span className="gradient-text">ProductVision</span>?
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto">
              Professional-grade AI that understands product photography like a seasoned studio photographer
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <AnimatedCard
                key={feature.title}
                delay={index * 0.2}
                className="p-8 text-center group"
              >
                <div className="relative mb-6">
                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${feature.color} text-white shadow-lg`}>
                    {feature.icon}
                  </div>
                  <motion.div
                    animate={{ 
                      scale: prefersReducedMotion ? 1 : [1, 1.2, 1],
                      rotate: prefersReducedMotion ? 0 : [0, 5, -5, 0]
                    }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    className="absolute -top-2 -right-2 text-2xl"
                  >
                    ✨
                  </motion.div>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-4">
                  {feature.title}
                </h3>
                
                <p className="text-white/70 mb-6 leading-relaxed">
                  {feature.description}
                </p>
                
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm font-medium text-white">
                  <Star className="w-4 h-4 text-yellow-400" />
                  {feature.stats}
                </div>
              </AnimatedCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <AnimatedCard className="p-12 bg-gradient-to-br from-purple-500/20 to-blue-500/20 border-purple-400/30">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                Ready to Transform Your
                <br />
                <span className="gradient-text">Product Photography?</span>
              </h2>
              
              <p className="text-xl text-white/80 max-w-2xl mx-auto">
                Join thousands of creators who've already generated stunning product images with AI
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
                <Link href="/custom-generate">
                  <GradientButton 
                    size="lg" 
                    className="text-lg px-10 py-5 shadow-2xl"
                    icon={<Camera className="w-6 h-6" />}
                  >
                    Start Your First Project
                  </GradientButton>
                </Link>
                
                <div className="text-sm text-white/60">
                  No credit card required • Free to start
                </div>
              </div>
            </motion.div>
          </AnimatedCard>
        </div>
      </section>
    </div>
  );
}
