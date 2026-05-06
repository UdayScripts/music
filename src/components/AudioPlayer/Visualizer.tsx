
"use client";

import React, { useRef, useEffect } from 'react';
import { useMusic } from '@/context/MusicContext';

interface VisualizerProps {
  children?: React.ReactNode;
  className?: string;
}

export function Visualizer({ children, className }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { analyser, isPlaying } = useMusic();

  useEffect(() => {
    if (!analyser || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let animationId: number;
    let hue = 0;

    const draw = () => {
      animationId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const innerRadius = Math.min(canvas.width, canvas.height) / 2.5;
      
      hue = (hue + 1) % 360;

      // Draw frequency bars radiating outwards
      for (let i = 0; i < bufferLength; i += 2) {
        const barHeight = (dataArray[i] / 255) * 60;
        const angle = (i / bufferLength) * Math.PI * 2;
        
        const x1 = centerX + Math.cos(angle) * innerRadius;
        const y1 = centerY + Math.sin(angle) * innerRadius;
        const x2 = centerX + Math.cos(angle) * (innerRadius + barHeight);
        const y2 = centerY + Math.sin(angle) * (innerRadius + barHeight);

        ctx.strokeStyle = `hsla(${(hue + i) % 360}, 100%, 50%, 0.8)`;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Outer glow
        ctx.strokeStyle = `hsla(${(hue + i) % 360}, 100%, 50%, 0.2)`;
        ctx.lineWidth = 12;
        ctx.stroke();
      }
    };

    if (isPlaying) {
      draw();
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => cancelAnimationFrame(animationId);
  }, [analyser, isPlaying]);

  return (
    <div className={`relative ${className}`}>
      <canvas 
        ref={canvasRef} 
        width={600} 
        height={600} 
        className="absolute inset-[-40px] w-[calc(100%+80px)] h-[calc(100%+80px)] pointer-events-none z-0" 
      />
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}
