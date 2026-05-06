
"use client";

import React, { useRef, useEffect } from 'react';
import { useMusic } from '@/context/MusicContext';

export function Visualizer() {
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

    const draw = () => {
      animationId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      // Draw mirrored bars
      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;

        // Use a gradient based on the intensity
        const opacity = Math.max(0.1, barHeight / canvas.height);
        ctx.fillStyle = `hsla(262, 83%, 58%, ${opacity})`;
        
        // Draw from center upwards and downwards for a wave look
        const yPos = (canvas.height - barHeight) / 2;
        
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, yPos, barWidth, barHeight, barWidth / 2);
        } else {
          ctx.rect(x, yPos, barWidth, barHeight);
        }
        ctx.fill();

        x += barWidth + 2;
      }
    };

    if (isPlaying) {
      draw();
    } else {
      // Draw static low wave when paused
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = `hsla(262, 83%, 58%, 0.1)`;
      let x = 0;
      const barWidth = (canvas.width / bufferLength) * 2.5;
      for (let i = 0; i < bufferLength; i++) {
        ctx.fillRect(x, canvas.height / 2 - 1, barWidth, 2);
        x += barWidth + 2;
      }
    }

    return () => cancelAnimationFrame(animationId);
  }, [analyser, isPlaying]);

  return (
    <div className="w-full h-16 flex items-center justify-center overflow-hidden">
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={64} 
        className="w-full h-full max-w-md opacity-80" 
      />
    </div>
  );
}
