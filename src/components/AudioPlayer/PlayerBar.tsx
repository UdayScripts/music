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
      className="fixed bottom-6 left-6 right-6 h-20 glass-card z-50 px-4 flex items-center justify-between rounded-[2rem] overflow-hidden animate-in slide-in-from-bottom-8 duration-500 cursor-pointer"
      onClick={() => router.push(`/playing/${currentSong.id}`)}
    >
      <div className="flex items-center gap-3 w-2/3 md:w-1/4 overflow-hidden">
        <div className="relative w-12 h-12 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm">
          <Image
            src={currentSong.image}
            alt={currentSong.song}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex flex-col truncate">
          <h3 className="text-sm font-bold truncate leading-tight">{currentSong.song}</h3>
          <p className="text-[10px] text-primary font-bold uppercase tracking-tight opacity-70 truncate">{currentSong.primary_artists}</p>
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
          className="h-10 w-10 text-primary bg-primary/5 rounded-xl md:hidden minimal-button"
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

      <div className="absolute bottom-0 left-4 right-4 h-1 bg-black/5 rounded-full md:hidden overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-300" 
          style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}