
"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from "react";
import { Song } from "@/types/music";

interface MusicContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  currentTime: number;
  duration: number;
  seek: (time: number) => void;
  volume: number;
  handleVolumeChange: (v: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
  queue: Song[];
  analyser: AnalyserNode | null;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [queue, setQueue] = useState<Song[]>([]);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const audio = new Audio();
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;
      
      const setupAudioContext = () => {
        if (!audioContextRef.current) {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          const ctx = new AudioContextClass();
          const analyserNode = ctx.createAnalyser();
          analyserNode.fftSize = 256;
          
          const source = ctx.createMediaElementSource(audio);
          source.connect(analyserNode);
          analyserNode.connect(ctx.destination);
          
          audioContextRef.current = ctx;
          sourceRef.current = source;
          setAnalyser(analyserNode);
        }
        
        if (audioContextRef.current?.state === 'suspended') {
          audioContextRef.current.resume();
        }
      };

      const onInteraction = () => {
        setupAudioContext();
        window.removeEventListener('click', onInteraction);
      };
      window.addEventListener('click', onInteraction);
      
      audio.addEventListener("timeupdate", () => setCurrentTime(audio.currentTime));
      audio.addEventListener("loadedmetadata", () => setDuration(audio.duration));
      audio.addEventListener("ended", () => nextSong());
      
      return () => {
        audio.pause();
        audio.src = "";
        window.removeEventListener('click', onInteraction);
      };
    }
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
    audioRef.current.muted = isMuted;
  }, [volume, isMuted]);

  const playSong = (song: Song, newQueue?: Song[]) => {
    if (!audioRef.current) return;
    
    if (currentSong?.id === song.id) {
      togglePlay();
      return;
    }

    setCurrentSong(song);
    if (newQueue) setQueue(newQueue);
    
    audioRef.current.src = song.media_url;
    audioRef.current.play().catch(() => setIsPlaying(false));
    setIsPlaying(true);

    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentSong) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
    
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const nextSong = () => {
    if (queue.length === 0 || !currentSong) return;
    const index = queue.findIndex(s => s.id === currentSong.id);
    if (index < queue.length - 1) {
      playSong(queue[index + 1]);
    }
  };

  const prevSong = () => {
    if (queue.length === 0 || !currentSong) return;
    const index = queue.findIndex(s => s.id === currentSong.id);
    if (index > 0) {
      playSong(queue[index - 1]);
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (v: number) => setVolume(v);
  const toggleMute = () => setIsMuted(!isMuted);

  return (
    <MusicContext.Provider
      value={{
        currentSong,
        isPlaying,
        playSong,
        togglePlay,
        nextSong,
        prevSong,
        currentTime,
        duration,
        seek,
        volume,
        handleVolumeChange,
        isMuted,
        toggleMute,
        queue,
        analyser
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error("useMusic must be used within MusicProvider");
  return context;
}
