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
      className="fixed bottom-6 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:max-w-2xl lg:max-w-4xl h-18 sm:h-24 glass-card z-50 px-3 sm:px-6 flex items-center justify-between rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden animate-in slide-in-from-bottom-8 duration-500 cursor-pointer group"
      onClick={() => router.push(`/playing/${currentSong.id}`)}
    >
      {/* Mini Player Section */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <div className="relative w-11 h-11 sm:w-14 sm:h-14 rounded-2xl overflow-hidden flex-shrink-0 shadow-md group-hover:scale-105 transition-transform duration-500">
          <Image
            src={currentSong.image}
            alt={currentSong.song}
            fill
            className="object-cover"
            sizes="60px"
          />
        </div>
        <div className="flex flex-col min-w-0">
          <h3 className="text-xs sm:text-sm font-bold truncate leading-tight text-foreground/90">{currentSong.song}</h3>
          <p className="text-[9px] sm:text-[10px] text-primary font-bold uppercase tracking-widest opacity-60 truncate">
            {currentSong.primary_artists}
          </p>
        </div>
      </div>

      {/* Desktop Controls (Hidden on Mobile) */}
      <div className="hidden md:block flex-[2] max-w-lg px-8" onClick={(e) => e.stopPropagation()}>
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

      {/* Mobile & Desktop Action Area */}
      <div className="flex items-center justify-end gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePlay}
          className="h-10 w-10 sm:h-12 sm:w-12 text-primary bg-primary/5 hover:bg-primary/10 rounded-xl sm:rounded-2xl md:hidden minimal-button"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.push(`/playing/${currentSong.id}`)}
          className="hidden md:flex text-muted-foreground/40 hover:text-primary rounded-2xl h-11 w-11 minimal-button transition-colors"
        >
          <Maximize2 className="w-5 h-5" />
        </Button>
      </div>

      {/* Subtle Integrated Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5">
        <div 
          className="h-full bg-primary/30 transition-all duration-300" 
          style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}