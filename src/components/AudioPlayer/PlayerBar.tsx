"use client";

import React from "react";
import { useMusic } from "@/context/MusicContext";
import { Controls } from "./Controls";
import Image from "next/image";
import { Download, Maximize2, Play, Pause } from "lucide-react";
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

  if (!currentSong) return null;
  
  if (pathname?.startsWith('/playing/')) return null;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(currentSong.media_url, '_blank');
  };

  const expandPlayer = () => {
    router.push(`/playing/${currentSong.id}`);
  };

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 h-20 md:h-24 bg-white/80 backdrop-blur-2xl border-t border-border/50 z-50 px-4 md:px-8 flex items-center justify-between animate-in slide-in-from-bottom duration-500 shadow-[0_-8px_30px_rgb(0,0,0,0.04)]"
      onClick={expandPlayer}
    >
      {/* Mobile-Friendly Song Info */}
      <div className="flex items-center gap-3 w-1/2 md:w-1/4">
        <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden shadow-lg flex-shrink-0 border border-black/5">
          <Image
            src={currentSong.image}
            alt={currentSong.song}
            fill
            className="object-cover"
            sizes="56px"
          />
        </div>
        <div className="flex flex-col truncate">
          <h3 className="text-sm font-bold truncate tracking-tight">{currentSong.song}</h3>
          <p className="text-[11px] text-muted-foreground truncate font-medium">{currentSong.primary_artists}</p>
        </div>
      </div>

      {/* Main Controls (Desktop only) */}
      <div className="hidden md:block flex-1 max-w-2xl px-8" onClick={(e) => e.stopPropagation()}>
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

      {/* Mobile Play/Pause & Actions */}
      <div className="flex items-center justify-end w-1/2 md:w-1/4 gap-1 md:gap-3" onClick={(e) => e.stopPropagation()}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePlay}
          className="md:hidden text-primary h-11 w-11 hover:bg-primary/5 active:scale-90 transition-transform"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </Button>
        
        <div className="hidden md:flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={expandPlayer}
            className="text-muted-foreground hover:text-primary rounded-xl"
          >
            <Maximize2 className="w-5 h-5" />
          </Button>
          <Button 
            variant="secondary" 
            size="sm" 
            className="gap-2 rounded-xl h-10 px-4 font-semibold text-primary bg-primary/10 hover:bg-primary/20 transition-all active:scale-95" 
            onClick={handleDownload}
          >
            <Download className="w-4 h-4" />
            Download
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden text-muted-foreground rounded-full" 
          onClick={handleDownload}
        >
          <Download className="w-5 h-5" />
        </Button>
      </div>

      {/* Progress Bar (Mobile Tiny Bottom) */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-secondary md:hidden">
        <div 
          className="h-full bg-primary transition-all duration-300" 
          style={{ width: `${(currentTime / duration) * 100}%` }}
        />
      </div>
    </div>
  );
}