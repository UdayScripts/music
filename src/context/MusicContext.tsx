
"use client";

import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from "react";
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
  shuffle: boolean;
  toggleShuffle: () => void;
  repeat: 'none' | 'one' | 'all';
  toggleRepeat: () => void;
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
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<'none' | 'one' | 'all'>('none');
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Refs for state values to be used in event listeners to avoid stale closures
  const queueRef = useRef(queue);
  const currentSongRef = useRef(currentSong);
  const shuffleRef = useRef(shuffle);
  const repeatRef = useRef(repeat);

  useEffect(() => {
    queueRef.current = queue;
    currentSongRef.current = currentSong;
    shuffleRef.current = shuffle;
    repeatRef.current = repeat;
  }, [queue, currentSong, shuffle, repeat]);

  const playSong = useCallback((song: Song, newQueue?: Song[]) => {
    if (!audioRef.current) return;
    
    if (currentSongRef.current?.id === song.id) {
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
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
  }, []);

  const nextSong = useCallback(() => {
    const currentQueue = queueRef.current;
    const currentS = currentSongRef.current;
    const isShuffle = shuffleRef.current;
    const currentRepeat = repeatRef.current;

    if (currentQueue.length === 0 || !currentS) return;

    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * currentQueue.length);
      playSong(currentQueue[randomIndex]);
      return;
    }

    const index = currentQueue.findIndex(s => s.id === currentS.id);
    if (index < currentQueue.length - 1) {
      playSong(currentQueue[index + 1]);
    } else if (currentRepeat === 'all') {
      playSong(currentQueue[0]);
    } else {
      setIsPlaying(false);
    }
  }, [playSong]);

  const prevSong = useCallback(() => {
    const currentQueue = queueRef.current;
    const currentS = currentSongRef.current;

    if (currentQueue.length === 0 || !currentS) return;
    const index = currentQueue.findIndex(s => s.id === currentS.id);
    if (index > 0) {
      playSong(currentQueue[index - 1]);
    }
  }, [playSong]);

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
      
      const handleEnded = () => {
        if (repeatRef.current === 'one') {
          audio.currentTime = 0;
          audio.play();
        } else {
          nextSong();
        }
      };

      audio.addEventListener("ended", handleEnded);
      
      return () => {
        audio.pause();
        audio.src = "";
        audio.removeEventListener("ended", handleEnded);
        window.removeEventListener('click', onInteraction);
      };
    }
  }, [nextSong]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
    audioRef.current.muted = isMuted;
  }, [volume, isMuted]);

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

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (v: number) => setVolume(v);
  const toggleMute = () => setIsMuted(!isMuted);
  const toggleShuffle = () => setShuffle(prev => !prev);
  const toggleRepeat = () => {
    setRepeat(prev => {
      if (prev === 'none') return 'all';
      if (prev === 'all') return 'one';
      return 'none';
    });
  };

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
        shuffle,
        toggleShuffle,
        repeat,
        toggleRepeat,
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
