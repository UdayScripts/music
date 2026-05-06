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
      className="fixed bottom-4 left-4 right-4 h-22 md:h-26 bg-white/60 backdrop-blur-3xl border border-white/60 z-50 px-5 md:px-8 flex items-center justify-between animate-in slide-in-from-bottom-full duration-700 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[2.5rem]"
      onClick={expandPlayer}
    >
      {/* Mobile-Friendly Song Info */}
      <div className="flex items-center gap-4 w-1/2 md:w-1/4">
        <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0 border-2 border-white/50 bg-secondary/50">
          <Image
            src={currentSong.image}
            alt={currentSong.song}
            fill
            className="object-cover"
            sizes="64px"
          />
        </div>
        <div className="flex flex-col truncate">
          <h3 className="text-base font-black truncate tracking-tight leading-tight">{currentSong.song}</h3>
          <p className="text-[11px] text-primary truncate font-bold uppercase tracking-wider opacity-80">{currentSong.primary_artists}</p>
        </div>
      </div>

      {/* Main Controls (Desktop only) */}
      <div className="hidden md:block flex-1 max-w-2xl px-12" onClick={(e) => e.stopPropagation()}>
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
      <div className="flex items-center justify-end w-1/2 md:w-1/4 gap-2 md:gap-4" onClick={(e) => e.stopPropagation()}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePlay}
          className="md:hidden text-primary h-12 w-12 bg-white/40 border border-white/60 rounded-2xl shadow-lg active:scale-90 transition-transform"
        >
          {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
        </Button>
        
        <div className="hidden md:flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={expandPlayer}
            className="text-muted-foreground hover:text-primary rounded-2xl h-11 w-11 hover:bg-white/40 transition-all"
          >
            <Maximize2 className="w-6 h-6" />
          </Button>
          <Button 
            variant="secondary" 
            size="lg" 
            className="gap-2 rounded-2xl h-12 px-6 font-black text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-all active:scale-95" 
            onClick={handleDownload}
          >
            <Download className="w-5 h-5" />
            Download
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden text-primary h-12 w-12 bg-primary/10 rounded-2xl border border-primary/20" 
          onClick={handleDownload}
        >
          <Download className="w-6 h-6" />
        </Button>
      </div>

      {/* Progress Bar (Mobile Tiny Bottom) */}
      <div className="absolute bottom-4 left-6 right-6 h-1 bg-white/40 rounded-full md:hidden overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-300 rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]" 
          style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}