"use client";

import React from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface ControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onSkipNext?: () => void;
  onSkipBack?: () => void;
  currentTime: number;
  duration: number;
  onSeek: (value: number) => void;
  volume: number;
  onVolumeChange: (value: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function Controls({
  isPlaying,
  onPlayPause,
  onSkipNext,
  onSkipBack,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
}: ControlsProps) {
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl gap-2">
      <div className="flex items-center gap-4 md:gap-6">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-accent">
          <Shuffle className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onSkipBack} className="text-foreground hover:text-accent">
          <SkipBack className="w-6 h-6 fill-current" />
        </Button>
        <Button
          onClick={onPlayPause}
          className="w-12 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </Button>
        <Button variant="ghost" size="icon" onClick={onSkipNext} className="text-foreground hover:text-accent">
          <SkipForward className="w-6 h-6 fill-current" />
        </Button>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-accent">
          <Repeat className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-center gap-3 w-full">
        <span className="text-xs font-mono text-muted-foreground min-w-[40px] text-right">
          {formatTime(currentTime)}
        </span>
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={1}
          onValueChange={(vals) => onSeek(vals[0])}
          className="flex-1 cursor-pointer"
        />
        <span className="text-xs font-mono text-muted-foreground min-w-[40px]">
          {formatTime(duration)}
        </span>
      </div>

      <div className="flex items-center gap-3 w-32 ml-auto lg:absolute lg:right-8">
        <Button variant="ghost" size="icon" onClick={onToggleMute} className="text-muted-foreground hover:text-accent shrink-0">
          {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </Button>
        <Slider
          value={[isMuted ? 0 : volume * 100]}
          max={100}
          step={1}
          onValueChange={(vals) => onVolumeChange(vals[0] / 100)}
          className="cursor-pointer"
        />
      </div>
    </div>
  );
}