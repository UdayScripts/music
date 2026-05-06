"use client";

import React, { useEffect, useRef, useState } from "react";
import { Song } from "@/types/music";
import { Controls } from "./Controls";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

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
      audioRef.current.src = currentSong.media_preview_url;
      audioRef.current.play().catch(() => {
        // Handle autoplay policy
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

  if (!currentSong) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-card/80 backdrop-blur-xl border-t border-border z-50 px-4 md:px-8 py-2 flex items-center justify-between animate-in slide-in-from-bottom duration-500">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={onNext}
      />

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
          <h3 className="text-sm font-semibold truncate hover:text-accent cursor-pointer">
            {currentSong.song}
          </h3>
          <p className="text-xs text-muted-foreground truncate">
            {currentSong.primary_artists}
          </p>
        </div>
      </div>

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
    </div>
  );
}