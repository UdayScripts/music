"use client";

import React from "react";
import { useMusic } from "@/context/MusicContext";
import { Controls } from "./Controls";
import Image from "next/image";
import { Maximize2, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function PlayerBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    currentSong, 
    isPlaying, 
    togglePlay, 
    nextSong, 
    prevSong,
    currentTime,
    duration,
    seek,
    volume,
    handleVolumeChange,
    isMuted,
    toggleMute
  } = useMusic();

  if (!currentSong || pathname?.startsWith('/playing/')) return null;

  return (
    <div 
      className="fixed bottom-4 sm:bottom-6 left-4 right-4 sm:left-6 sm:right-6 h-16 sm:h-20 glass-card z-50 px-3 sm:px-4 flex items-center justify-between rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden animate-in slide-in-from-bottom-8 duration-500 cursor-pointer shadow-2xl shadow-black/10 ring-1 ring-white/20"
      onClick={() => router.push(`/playing/${currentSong.id}`)}
    >
      <div className="flex items-center gap-2 sm:gap-3 w-3/4 sm:w-1/4 overflow-hidden">
        <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl overflow-hidden flex-shrink-0 shadow-sm ring-1 ring-black/5">
          <Image
            src={currentSong.image}
            alt={currentSong.song}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex flex-col truncate pr-2">
          <h3 className="text-xs sm:text-sm font-bold truncate leading-tight">{currentSong.song}</h3>
          <p className="text-[9px] sm:text-[10px] text-primary font-bold uppercase tracking-tight opacity-70 truncate">
            {currentSong.primary_artists}
          </p>
        </div>
      </div>

      <div className="hidden md:block flex-1 max-w-lg px-8" onClick={(e) => e.stopPropagation()}>
        <Controls
          isPlaying={isPlaying}
          onPlayPause={togglePlay}
          onSkipNext={nextSong}
          onSkipBack={prevSong}
          currentTime={currentTime}
          duration={duration}
          onSeek={seek}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          isMuted={isMuted}
          onToggleMute={toggleMute}
        />
      </div>

      <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePlay}
          className="h-10 w-10 text-primary bg-primary/5 hover:bg-primary/10 rounded-xl md:hidden minimal-button"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.push(`/playing/${currentSong.id}`)}
          className="hidden md:flex text-muted-foreground hover:text-primary rounded-xl minimal-button"
        >
          <Maximize2 className="w-5 h-5" />
        </Button>
      </div>

      {/* Mobile Progress Bar Overlay */}
      <div className="absolute bottom-0 left-3 right-3 h-0.5 bg-black/5 rounded-full md:hidden overflow-hidden">
        <div 
          className="h-full bg-primary/40 transition-all duration-300" 
          style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}
