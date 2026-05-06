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
  const fetchedId = useRef<string | null>(null);

  useEffect(() => {
    async function fetchSong() {
      const songId = id as string;
      
      // If the current song in context is already the one we're looking for, use it.
      if (currentSong?.id === songId) {
        setSongData(currentSong);
        setLoading(false);
        setError(false);
        fetchedId.current = songId;
        return;
      }

      if (fetchedId.current === songId) return;
      
      setLoading(true);
      setError(false);
      fetchedId.current = songId;

      try {
        const song = await getSongById(songId);
        if (song) {
          setSongData(song);
          // Auto play if it's a different song than currently playing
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

  const activeSong = songData || (currentSong?.id === id ? currentSong : null);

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
            We couldn't retrieve the details for this track. It might have been removed or the link is invalid.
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
    <div className="fixed inset-0 bg-background flex flex-col z-[60] animate-in slide-in-from-bottom duration-500">
      <header className="px-6 py-8 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-10 w-10">
          <ChevronDown className="w-6 h-6" />
        </Button>
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Playing Now</p>
        </div>
        <div className="w-10" /> {/* Spacer for symmetry */}
      </header>

      <main className="flex-1 flex flex-col items-center px-8 pb-12 overflow-y-auto">
        <div className="w-full max-w-sm flex flex-col items-center gap-10">
          <div className="relative w-full aspect-square rounded-[3.5rem] overflow-hidden shadow-2xl shadow-primary/5">
            <Image
              src={activeSong.image}
              alt={activeSong.song}
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="w-full space-y-2 text-center">
            <h1 className="text-2xl font-bold truncate leading-tight px-4">{activeSong.song}</h1>
            <p className="text-primary font-semibold text-sm truncate opacity-80 uppercase tracking-wide">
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
    </div>
  );
}
