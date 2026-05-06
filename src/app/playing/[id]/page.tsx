"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { getSongById } from "@/lib/api";
import { Song } from "@/types/music";
import Image from "next/image";
import { ChevronDown, Download, Heart, Share2, MoreVertical } from "lucide-react";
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
  const fetchedId = useRef<string | null>(null);

  useEffect(() => {
    async function fetchSong() {
      const songId = id as string;
      
      // If context already has this song, use it immediately
      if (currentSong?.id === songId) {
        setSongData(currentSong);
        setLoading(false);
        fetchedId.current = songId;
        return;
      }

      // Avoid refetching the same ID
      if (fetchedId.current === songId) return;
      
      setLoading(true);
      fetchedId.current = songId;
      
      try {
        const song = await getSongById(songId);
        if (song) {
          setSongData(song);
          // Only auto-play if nothing is currently playing or it's a new song
          if (!currentSong || currentSong.id !== song.id) {
            playSong(song);
          }
        }
      } catch (error) {
        console.error("Failed to fetch song:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchSong();
  }, [id, currentSong, playSong]);

  const handleDownload = () => {
    const song = songData || currentSong;
    if (song) {
      window.open(song.media_url, '_blank');
    }
  };

  if (loading && !songData && !currentSong) {
    return (
      <div className="fixed inset-0 bg-background p-8 flex flex-col items-center justify-center space-y-12 z-50">
        <Skeleton className="w-full max-w-sm aspect-square rounded-[2.5rem]" />
        <div className="space-y-4 w-full max-w-sm text-center">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-6 w-2/3 mx-auto rounded-xl" />
        </div>
      </div>
    );
  }

  const activeSong = songData || currentSong;

  if (!activeSong) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center space-y-6">
        <p className="text-muted-foreground text-lg">Song details could not be loaded</p>
        <Button onClick={() => router.push('/')} className="rounded-2xl h-12 px-8">Return to Search</Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background flex flex-col z-[60] overflow-hidden animate-in slide-in-from-bottom duration-500">
      <header className="px-6 py-6 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-12 w-12 bg-secondary/50 text-foreground">
          <ChevronDown className="w-6 h-6" />
        </Button>
        <div className="text-center">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1">Now Playing</h2>
          <p className="text-[11px] font-semibold text-foreground truncate max-w-[150px]">{activeSong.album}</p>
        </div>
        <Button variant="ghost" size="icon" className="rounded-2xl h-12 w-12 bg-secondary/50 text-foreground">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-8 pb-12 overflow-y-auto">
        <div className="w-full max-w-md flex flex-col items-center gap-10">
          <div className="relative w-full aspect-square rounded-[2.5rem] overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] ring-1 ring-black/[0.03]">
            <Image
              src={activeSong.image}
              alt={activeSong.song}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 512px"
            />
          </div>

          <div className="w-full space-y-1">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-3xl font-extrabold truncate tracking-tight text-foreground">{activeSong.song}</h1>
                <p className="text-lg text-muted-foreground font-semibold truncate">{activeSong.primary_artists}</p>
              </div>
              <Button variant="ghost" size="icon" className="text-primary h-12 w-12 rounded-2xl bg-primary/5 hover:bg-primary/10">
                <Heart className="w-7 h-7" />
              </Button>
            </div>
          </div>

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

          <div className="w-full grid grid-cols-2 gap-4 mt-4">
            <Button 
              onClick={handleDownload}
              size="lg"
              className="rounded-3xl h-14 text-base font-bold gap-3 bg-primary hover:bg-primary shadow-xl shadow-primary/20 transition-all active:scale-95"
            >
              <Download className="w-5 h-5" />
              Download
            </Button>
            <Button 
              variant="secondary"
              size="lg"
              className="rounded-3xl h-14 text-base font-bold gap-3 bg-secondary/80 hover:bg-secondary shadow-lg shadow-black/[0.02] transition-all active:scale-95"
            >
              <Share2 className="w-5 h-5" />
              Share
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
