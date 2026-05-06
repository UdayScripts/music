
"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { getSongById } from "@/lib/api";
import { Song } from "@/types/music";
import Image from "next/image";
import { ChevronLeft, Download, Heart, Share2 } from "lucide-react";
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
      
      // If this song is already the current playing song, use it immediately
      if (currentSong?.id === songId) {
        setSongData(currentSong);
        setLoading(false);
        fetchedId.current = songId;
        return;
      }

      // Avoid refetching if we already started fetching this ID
      if (fetchedId.current === songId) return;
      
      setLoading(true);
      fetchedId.current = songId;
      
      try {
        const song = await getSongById(songId);
        if (song) {
          setSongData(song);
          // If no song is playing or it's a different one, start playing this one
          if (currentSong?.id !== song.id) {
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
  }, [id, currentSong?.id, playSong]);

  const handleDownload = () => {
    if (songData) {
      window.open(songData.media_url, '_blank');
    }
  };

  if (loading && !songData) {
    return (
      <div className="min-h-screen bg-background p-8 flex flex-col items-center justify-center space-y-8">
        <Skeleton className="w-80 h-80 rounded-3xl" />
        <div className="space-y-4 w-64 text-center">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4 mx-auto" />
        </div>
      </div>
    );
  }

  if (!songData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <p className="text-muted-foreground">Song not found</p>
        <Button onClick={() => router.push('/')}>Return to Search</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/30 to-background flex flex-col overflow-hidden">
      <header className="p-6 flex items-center justify-between z-10">
        <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="rounded-full bg-background/20 backdrop-blur-sm hover:bg-background/40">
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <div className="text-center">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary-foreground/70 mb-1">Now Playing</h2>
          <p className="text-xs font-medium text-primary-foreground truncate max-w-[200px]">{songData.album}</p>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full bg-background/20 backdrop-blur-sm">
          <Share2 className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-8 pb-32">
        <div className="w-full max-w-md flex flex-col items-center space-y-10">
          <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
            <Image
              src={songData.image}
              alt={songData.song}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 400px"
            />
          </div>

          <div className="w-full space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-3xl font-bold truncate tracking-tight">{songData.song}</h1>
                <p className="text-lg text-muted-foreground truncate">{songData.primary_artists}</p>
              </div>
              <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80 shrink-0">
                <Heart className="w-8 h-8" />
              </Button>
            </div>
          </div>

          <div className="w-full pt-4">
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

          <div className="pt-6">
            <Button 
              onClick={handleDownload}
              size="lg"
              className="rounded-full px-10 h-14 text-base font-semibold gap-3 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-105"
            >
              <Download className="w-5 h-5" />
              Download MP3
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
