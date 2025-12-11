'use client';

import { useState, useEffect } from 'react';

export function usePerformanceMode() {
  const [isLowPerformance, setIsLowPerformance] = useState(false);

  useEffect(() => {
    // Check for performance indicators
    const checkPerformance = () => {
      // Check hardware concurrency (CPU cores)
      const cores = navigator.hardwareConcurrency || 4;
      
      // Check memory (if available)
      const memory = (navigator as any).deviceMemory || 4;
      
      // Check connection speed
      const connection = (navigator as any).connection;
      const isSlowConnection = connection && (
        connection.effectiveType === 'slow-2g' || 
        connection.effectiveType === '2g' ||
        connection.effectiveType === '3g'
      );

      // Determine if we should use performance mode
      const shouldUsePerformanceMode = cores < 4 || memory < 4 || isSlowConnection;
      
      setIsLowPerformance(shouldUsePerformanceMode);
    };

    checkPerformance();

    // Listen for connection changes
    const connection = (navigator as any).connection;
    if (connection) {
      connection.addEventListener('change', checkPerformance);
      return () => connection.removeEventListener('change', checkPerformance);
    }
  }, []);

  return isLowPerformance;
}