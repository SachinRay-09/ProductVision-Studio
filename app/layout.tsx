'use client';

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { motion } from 'framer-motion';
import { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { usePerformanceMode } from '@/lib/hooks/usePerformanceMode';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isLowPerformance = usePerformanceMode();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Generate', href: '/generate' },
    { name: 'Custom', href: '/custom-generate' },
    { name: 'History', href: '/history' },
    { name: 'Admin', href: '/admin' }
  ];

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>ProductVision Studio - AI Product Photography</title>
        <meta name="description" content="Generate professional product photography with AI using FIBO and Gemma 3" />
      </head>
      <body className={`${inter.className} bg-slate-950 text-white overflow-x-hidden`}>
        {/* Animated background gradient */}
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-950/50 via-slate-950 to-purple-950/50" />
          
          {/* Animated mesh gradient */}
          <div className="absolute inset-0 mesh-gradient" />
          
          {/* Animated shapes - Optimized */}
          <motion.div
            animate={{
              x: [0, 80, 0],
              y: [0, -80, 0],
            }}
            transition={{ duration: isLowPerformance ? 35 : 25, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 left-0 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl will-change-transform"
          />
          
          <motion.div
            animate={{
              x: [0, -80, 0],
              y: [0, -40, 0],
            }}
            transition={{ duration: isLowPerformance ? 40 : 30, repeat: Infinity, delay: 3, ease: "linear" }}
            className="absolute bottom-0 right-0 w-80 h-80 bg-purple-500/8 rounded-full blur-3xl will-change-transform"
          />

          <motion.div
            animate={{
              x: [0, 40, 0],
              y: [0, 80, 0],
            }}
            transition={{ duration: isLowPerformance ? 45 : 35, repeat: Infinity, delay: 7, ease: "linear" }}
            className="absolute top-1/2 left-1/2 w-60 h-60 bg-emerald-500/6 rounded-full blur-3xl will-change-transform"
          />
        </div>

        {/* Navbar */}
        <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-white/10">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center font-bold shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-xl gradient-text">ProductVision</span>
                <div className="text-xs text-white/60">Studio</div>
              </div>
            </motion.div>
            
            {/* Navigation links */}
            <div className="flex gap-1 bg-white/5 rounded-xl p-1 backdrop-blur-sm">
              {navItems.map((item, idx) => {
                const isActive = pathname === item.href;
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Link
                      href={item.href}
                      className={`
                        relative px-4 py-2 rounded-lg text-sm font-medium transition-all
                        ${isActive 
                          ? 'text-white bg-white/10 shadow-lg' 
                          : 'text-white/70 hover:text-white hover:bg-white/5'
                        }
                      `}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <span className="relative z-10">{item.name}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Main content */}
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen pt-20"
        >
          {children}
        </motion.main>

        {/* Floating particles - Optimized for performance */}
        {isClient && !isLowPerformance && (
          <div className="fixed inset-0 pointer-events-none z-0">
            {Array.from({ length: isLowPerformance ? 3 : 6 }).map((_, i) => {
              const randomX = Math.random() * (window?.innerWidth || 1920);
              const randomY = Math.random() * (window?.innerHeight || 1080);
              const randomDuration = Math.random() * 4 + 3;
              const randomDelay = Math.random() * 3;
              
              return (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-blue-400/20 rounded-full"
                  initial={{
                    x: randomX,
                    y: randomY,
                  }}
                  animate={{
                    y: [null, -15, null],
                    opacity: [0, 0.6, 0],
                  }}
                  transition={{
                    duration: randomDuration,
                    repeat: Infinity,
                    delay: randomDelay,
                    ease: "linear"
                  }}
                />
              );
            })}
          </div>
        )}
      </body>
    </html>
  );
}
