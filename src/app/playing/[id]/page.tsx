"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { getSongById } from "@/lib/api";
import { Song } from "@/types/music";
import Image from "next/image";
import { ChevronDown, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Controls } from "@/components/AudioPlayer/Controls";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlayingPage() {
  const { id } = useParams();
  const router = useRouter();
  const { 
    currentSong, 
    playSong, 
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
  
  const [songData, setSongData] = useState<Song | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<boolean>(false);
  const fetchingId = useRef<string | null>(null);

  // Synchronize URL with the currently playing song from context
  useEffect(() => {
    if (currentSong && currentSong.id !== id) {
      router.replace(`/playing/${currentSong.id}`);
    }
  }, [currentSong, id, router]);

  // Fetch song data if we land on a URL directly or if it doesn't match current context
  useEffect(() => {
    async function fetchSong() {
      const songId = id as string;
      
      // If context already has this song, just use it
      if (currentSong?.id === songId) {
        setSongData(null); // Clear local fetch state
        setLoading(false);
        setError(false);
        return;
      }

      // Prevent duplicate fetches for the same ID
      if (fetchingId.current === songId) return;
      
      setLoading(true);
      setError(false);
      fetchingId.current = songId;

      try {
        const song = await getSongById(songId);
        if (song) {
          setSongData(song);
          // Only auto-play if nothing is playing or it's a different song
          if (!currentSong || currentSong.id !== song.id) {
            playSong(song);
          }
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error fetching song:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchSong();
  }, [id, currentSong, playSong]);

  // Priority: 1. Context Song (if IDs match), 2. Fetched Song Data
  const activeSong = (currentSong?.id === id ? currentSong : null) || songData;

  if (loading && !activeSong) {
    return (
      <div className="fixed inset-0 bg-background p-12 flex flex-col items-center justify-center space-y-12">
        <Skeleton className="w-full max-w-[280px] aspect-square rounded-[3rem]" />
        <div className="space-y-4 w-full max-w-[280px]">
          <Skeleton className="h-8 w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3 mx-auto rounded-xl" />
        </div>
      </div>
    );
  }

  if (error && !activeSong) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-8 text-center space-y-6 animate-in fade-in duration-500">
        <div className="w-20 h-20 rounded-full bg-destructive/5 flex items-center justify-center">
          <AlertCircle className="w-10 h-10 text-destructive/40" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Song not found</h2>
          <p className="text-sm text-muted-foreground max-w-[240px]">
            We couldn't retrieve the details for this track.
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => router.push("/")}
          className="rounded-2xl gap-2 px-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Search
        </Button>
      </div>
    );
  }

  if (!activeSong) return null;

  return (
    <div className="fixed inset-0 bg-background flex flex-col z-[60] animate-in slide-in-from-bottom duration-500 overflow-hidden">
      <header className="px-6 py-4 sm:py-8 flex items-center justify-between z-10">
        <Button variant="ghost" size="icon" onClick={() => router.push("/")} className="rounded-2xl h-10 w-10 minimal-button">
          <ChevronDown className="w-6 h-6" />
        </Button>
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">Playing Now</p>
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 sm:px-12 pb-12 sm:pb-20 overflow-y-auto overflow-x-hidden">
        <div className="w-full max-w-sm flex flex-col items-center gap-8 sm:gap-12">
          {/* Minimal Poster Display */}
          <div className="relative w-full aspect-square max-w-[300px] sm:max-w-none rounded-[2.5rem] sm:rounded-[3.5rem] overflow-hidden shadow-2xl transition-all duration-700 ring-1 ring-black/5">
            <Image
              src={activeSong.image}
              alt={activeSong.song}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 640px) 280px, 400px"
            />
            {/* Subtle overlay for better depth */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/5" />
          </div>

          <div className="w-full space-y-1 text-center">
            <h1 className="text-xl sm:text-2xl font-bold truncate leading-tight px-4 text-foreground/90">
              {activeSong.song}
            </h1>
            <p className="text-primary font-bold text-xs sm:text-sm truncate opacity-80 uppercase tracking-widest">
              {activeSong.primary_artists}
            </p>
          </div>

          <div className="w-full">
            <Controls
              layout="full"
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
        </div>
      </main>

      {/* Background Ambience */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-primary/5 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}