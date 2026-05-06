
"use client";

import React, { useRef, useEffect } from 'react';
import { useMusic } from '@/context/MusicContext';

interface VisualizerProps {
  children?: React.ReactNode;
  className?: string;
}

export function Visualizer({ children, className }: VisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { analyser, isPlaying } = useMusic();

  useEffect(() => {
    if (!analyser || !containerRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const container = containerRef.current;
    if (!ctx) return;

    // Use higher resolution for Retina displays
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let animationId: number;
    let rotation = 0;

    const draw = () => {
      animationId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // Calculate average volume/beat intensity
      let sum = 0;
      // Focus on bass/mid frequencies for better beat detection (first half of array)
      const scanEnd = Math.floor(bufferLength * 0.5);
      for (let i = 0; i < scanEnd; i++) {
        sum += dataArray[i];
      }
      const average = sum / scanEnd;
      const intensity = average / 140; // Normalized intensity 0-1.x

      // 1. Pulsing Effect: Scale the entire container with the beat
      // Keep it subtle for mobile
      const scale = 1 + intensity * 0.03;
      container.style.transform = `scale(${scale})`;
      
      // 2. RGB Glow Pulse: Update intensity-based effects
      const glowIntensity = Math.min(intensity * 30, 40);
      container.style.filter = `drop-shadow(0 0 ${glowIntensity}px hsla(${rotation % 360}, 100%, 70%, ${0.4 + intensity * 0.2}))`;

      // 3. Canvas Drawing (Radial Bars behind the poster)
      ctx.clearRect(0, 0, rect.width, rect.height);
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      // Inner radius should be slightly smaller than the poster
      const innerRadius = (Math.min(rect.width, rect.height) / 2.3) * scale;
      
      rotation = (rotation + 0.5 + intensity * 1.5) % 360; // Speed up rotation with beat

      for (let i = 0; i < bufferLength; i += 4) { // Larger step for cleaner look
        const barHeight = (dataArray[i] / 255) * (rect.width * 0.15) * (0.5 + intensity);
        const angle = (i / bufferLength) * Math.PI * 2 + (rotation * Math.PI / 180);
        
        const x1 = centerX + Math.cos(angle) * innerRadius;
        const y1 = centerY + Math.sin(angle) * innerRadius;
        const x2 = centerX + Math.cos(angle) * (innerRadius + barHeight);
        const y2 = centerY + Math.sin(angle) * (innerRadius + barHeight);

        const hue = (rotation + (i / bufferLength) * 360) % 360;
        ctx.strokeStyle = `hsla(${hue}, 100%, 65%, ${0.2 + intensity * 0.4})`;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Extra glow layer for bars
        ctx.strokeStyle = `hsla(${hue}, 100%, 65%, 0.05)`;
        ctx.lineWidth = 10;
        ctx.stroke();
      }
    };

    if (isPlaying) {
      draw();
    } else {
      ctx.clearRect(0, 0, rect.width, rect.height);
      container.style.transform = 'scale(1)';
      container.style.filter = 'none';
    }

    return () => {
      cancelAnimationFrame(animationId);
      if (container) {
        container.style.transform = 'scale(1)';
        container.style.filter = 'none';
      }
    };
  }, [analyser, isPlaying]);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Background Reactive Canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-[-40%] w-[180%] h-[180%] pointer-events-none z-0 opacity-70" 
      />
      
      {/* Main Content (The Poster) */}
      <div ref={containerRef} className="relative z-10 w-full h-full transition-transform duration-75 ease-out will-change-transform">
        {children}
      </div>
    </div>
  );
}
