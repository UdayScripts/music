
"use client";

import React from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat, Repeat1 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useMusic } from "@/context/MusicContext";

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
  layout?: "full" | "compact";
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
  layout = "compact"
}: ControlsProps) {
  const { shuffle, toggleShuffle, repeat, toggleRepeat } = useMusic();

  const formatTime = (time: number) => {
    if (isNaN(time) || time === Infinity) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const isFull = layout === "full";

  return (
    <div className={cn("flex flex-col items-center w-full gap-4", isFull ? "max-w-md mx-auto" : "max-w-2xl")}>
      <div className={cn("flex items-center w-full", isFull ? "justify-between px-2" : "gap-6 justify-center")}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleShuffle}
          className={cn(
            "transition-colors", 
            shuffle ? "text-primary" : "text-muted-foreground/60 hover:text-primary",
            isFull ? "h-10 w-10" : "h-8 w-8"
          )}
        >
          <Shuffle className={cn("w-4 h-4", shuffle && "fill-current/10")} />
        </Button>
        
        <div className={cn("flex items-center", isFull ? "gap-6 sm:gap-10" : "gap-4 sm:gap-8")}>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onSkipBack} 
            className="text-foreground/80 hover:text-primary transition-all active:scale-90"
          >
            <SkipBack className={cn("fill-current", isFull ? "w-7 h-7 sm:w-8 sm:h-8" : "w-5 h-5")} />
          </Button>
          
          <Button
            onClick={onPlayPause}
            className={cn(
              "rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-90",
              isFull ? "w-16 h-16 sm:w-20 sm:h-20" : "w-11 h-11"
            )}
          >
            {isPlaying ? 
              <Pause className={cn("fill-current", isFull ? "w-7 h-7 sm:w-8 sm:h-8" : "w-5 h-5")} /> : 
              <Play className={cn("fill-current", isFull ? "w-7 h-7 sm:w-8 sm:h-8 ml-1" : "w-5 h-5 ml-0.5")} />
            }
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onSkipNext} 
            className="text-foreground/80 hover:text-primary transition-all active:scale-90"
          >
            <SkipForward className={cn("fill-current", isFull ? "w-7 h-7 sm:w-8 sm:h-8" : "w-5 h-5")} />
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleRepeat}
          className={cn(
            "transition-colors", 
            repeat !== 'none' ? "text-primary" : "text-muted-foreground/60 hover:text-primary",
            isFull ? "h-10 w-10" : "h-8 w-8"
          )}
        >
          {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
        </Button>
      </div>

      <div className="w-full space-y-1 sm:space-y-2">
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={0.1}
          onValueChange={(vals) => onSeek(vals[0])}
          className="cursor-pointer"
        />
        <div className="flex items-center justify-between px-1">
          <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground/50 tabular-nums">
            {formatTime(currentTime)}
          </span>
          <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground/50 tabular-nums">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {!isFull && (
        <div className="hidden lg:flex items-center gap-3 w-32 ml-auto lg:absolute lg:right-0">
          <Button variant="ghost" size="icon" onClick={onToggleMute} className="text-muted-foreground/60 hover:text-primary shrink-0 transition-colors">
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
      )}
    </div>
  );
}
