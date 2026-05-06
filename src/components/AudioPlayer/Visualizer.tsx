
"use client";

import React from 'react';

interface VisualizerProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * A simple wrapper component for the poster.
 * The beat-reactive canvas visualizer has been removed as requested.
 */
export function Visualizer({ children, className }: VisualizerProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}
