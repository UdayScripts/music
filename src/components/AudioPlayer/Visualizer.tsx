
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

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let animationId: number;
    let rotation = 0;

    const draw = () => {
      animationId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // Calculate average volume/beat intensity
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const average = sum / bufferLength;
      const intensity = average / 128; // Normalized intensity 0-2

      // 1. Pulsing Effect: Scale the entire container with the beat
      const scale = 1 + intensity * 0.05;
      container.style.transform = `scale(${scale})`;
      
      // 2. RGB Glow Pulse: Update intensity-based effects
      const glowIntensity = intensity * 40;
      container.style.filter = `drop-shadow(0 0 ${glowIntensity}px hsla(${rotation % 360}, 100%, 70%, 0.6))`;

      // 3. Canvas Drawing (Radial Bars behind the poster)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const innerRadius = (Math.min(canvas.width, canvas.height) / 2.5) * scale;
      
      rotation = (rotation + 1 + intensity * 2) % 360; // Speed up rotation with beat

      for (let i = 0; i < bufferLength; i += 2) {
        const barHeight = (dataArray[i] / 255) * 100 * intensity;
        const angle = (i / bufferLength) * Math.PI * 2 + (rotation * Math.PI / 180);
        
        const x1 = centerX + Math.cos(angle) * innerRadius;
        const y1 = centerY + Math.sin(angle) * innerRadius;
        const x2 = centerX + Math.cos(angle) * (innerRadius + barHeight);
        const y2 = centerY + Math.sin(angle) * (innerRadius + barHeight);

        const hue = (rotation + (i / bufferLength) * 360) % 360;
        ctx.strokeStyle = `hsla(${hue}, 100%, 60%, ${0.3 + intensity * 0.4})`;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Extra glow layer for bars
        ctx.strokeStyle = `hsla(${hue}, 100%, 60%, 0.1)`;
        ctx.lineWidth = 15;
        ctx.stroke();
      }
    };

    if (isPlaying) {
      draw();
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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
        width={800} 
        height={800} 
        className="absolute inset-[-100px] w-[calc(100%+200px)] h-[calc(100%+200px)] pointer-events-none z-0 opacity-80" 
      />
      
      {/* Main Content (The Poster) */}
      <div ref={containerRef} className="relative z-10 w-full h-full transition-transform duration-75 ease-out will-change-transform">
        {children}
      </div>
    </div>
  );
}
