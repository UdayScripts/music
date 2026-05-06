
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Song } from "@/types/music";
import { Controls } from "./Controls";
import Image from "next/image";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PlayerBarProps {
  currentSong: Song | null;
  onNext?: () => void;
  onPrev?: () => void;
}

export function PlayerBar({ currentSong, onNext, onPrev }: PlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (currentSong && audioRef.current) {
      audioRef.current.src = currentSong.media_url;
      audioRef.current.play().catch(() => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  }, [currentSong]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (value: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  const handleVolumeChange = (value: number) => {
    setVolume(value);
    if (audioRef.current) {
      audioRef.current.volume = value;
    }
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
  };

  const handleDownload = () => {
    if (currentSong) {
      window.open(currentSong.media_url, '_blank');
    }
  };

  if (!currentSong) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-card/90 backdrop-blur-xl border-t border-border z-50 px-4 md:px-8 py-2 flex items-center justify-between animate-in slide-in-from-bottom duration-500">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={onNext}
      />

      {/* Song Info */}
      <div className="flex items-center gap-4 w-1/4 min-w-[200px]">
        <div className="relative w-14 h-14 rounded-md overflow-hidden shadow-md flex-shrink-0">
          <Image
            src={currentSong.image}
            alt={currentSong.song}
            fill
            className="object-cover"
            sizes="56px"
          />
        </div>
        <div className="flex flex-col truncate">
          <h3 className="text-sm font-semibold truncate">{currentSong.song}</h3>
          <p className="text-xs text-muted-foreground truncate">{currentSong.primary_artists}</p>
        </div>
      </div>

      {/* Main Controls */}
      <Controls
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onSkipNext={onNext}
        onSkipBack={onPrev}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Actions */}
      <div className="flex items-center justify-end w-1/4">
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 hidden md:flex" 
          onClick={handleDownload}
        >
          <Download className="w-4 h-4" />
          Download
        </Button>
        <Button 
          variant="outline" 
          size="icon" 
          className="md:hidden" 
          onClick={handleDownload}
        >
          <Download className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
