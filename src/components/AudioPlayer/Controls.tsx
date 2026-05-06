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
    <div className={cn("flex flex-col items-center w-full gap-4 sm:gap-6", isFull ? "max-w-xl mx-auto" : "max-w-2xl")}>
      <div className={cn("flex items-center w-full", isFull ? "justify-between px-6 sm:px-12" : "justify-center gap-4 sm:gap-10")}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleShuffle}
          className={cn(
            "transition-colors minimal-button", 
            shuffle ? "text-primary" : "text-muted-foreground/30 hover:text-primary",
            isFull ? "h-11 w-11" : "h-8 w-8"
          )}
        >
          <Shuffle className={cn("w-4 h-4", shuffle && "fill-current/10")} />
        </Button>
        
        <div className={cn("flex items-center", isFull ? "gap-8 sm:gap-16" : "gap-4 sm:gap-8")}>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onSkipBack} 
            className="text-foreground/80 hover:text-primary transition-all active:scale-75 h-10 w-10 sm:h-14 sm:w-14"
          >
            <SkipBack className={cn("fill-current", isFull ? "w-8 h-8 sm:w-10 sm:h-10" : "w-5 h-5 sm:w-6 sm:h-6")} />
          </Button>
          
          <Button
            onClick={onPlayPause}
            className={cn(
              "rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xl shadow-primary/40 transition-all hover:scale-105 active:scale-90",
              isFull ? "w-20 h-20 sm:w-24 sm:h-24" : "w-11 h-11 sm:w-14 sm:h-14"
            )}
          >
            {isPlaying ? 
              <Pause className={cn("fill-current", isFull ? "w-8 h-8 sm:w-10 sm:h-10" : "w-5 h-5 sm:w-6 sm:h-6")} /> : 
              <Play className={cn("fill-current", isFull ? "w-8 h-8 sm:w-10 sm:h-10 ml-2" : "w-5 h-5 sm:w-6 sm:h-6 ml-0.5")} />
            }
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onSkipNext} 
            className="text-foreground/80 hover:text-primary transition-all active:scale-75 h-10 w-10 sm:h-14 sm:w-14"
          >
            <SkipForward className={cn("fill-current", isFull ? "w-8 h-8 sm:w-10 sm:h-10" : "w-5 h-5 sm:w-6 sm:h-6")} />
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleRepeat}
          className={cn(
            "transition-colors minimal-button", 
            repeat !== 'none' ? "text-primary" : "text-muted-foreground/30 hover:text-primary",
            isFull ? "h-11 w-11" : "h-8 w-8"
          )}
        >
          {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
        </Button>
      </div>

      {/* Progress Slider */}
      <div className="w-full space-y-2 px-2">
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={0.1}
          onValueChange={(vals) => onSeek(vals[0])}
          className="cursor-pointer h-5"
        />
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold text-muted-foreground/30 tabular-nums">
            {formatTime(currentTime)}
          </span>
          <span className="text-[10px] font-bold text-muted-foreground/30 tabular-nums">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {!isFull && (
        <div className="hidden xl:flex items-center gap-3 w-32 ml-auto xl:absolute xl:right-4">
          <Button variant="ghost" size="icon" onClick={onToggleMute} className="text-muted-foreground/40 hover:text-primary shrink-0 transition-colors minimal-button">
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