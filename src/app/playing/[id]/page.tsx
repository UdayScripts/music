
"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { getSongById } from "@/lib/api";
import { Song } from "@/types/music";
import Image from "next/image";
import { ChevronLeft, Download, Music, Share2, Heart } from "lucide-react";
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

  useEffect(() => {
    async function fetchSong() {
      if (currentSong?.id === id) {
        setSongData(currentSong);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      const song = await getSongById(id as string);
      if (song) {
        setSongData(song);
        // Automatically play if it's not the current song
        if (currentSong?.id !== song.id) {
          playSong(song);
        }
      }
      setLoading(false);
    }
    fetchSong();
  }, [id, currentSong, playSong]);

  const handleDownload = () => {
    if (songData) {
      window.open(songData.media_url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8 flex flex-col items-center justify-center space-y-8">
        <Skeleton className="w-80 h-80 rounded-2xl" />
        <div className="space-y-4 w-64">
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
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background flex flex-col">
      <header className="p-6 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <h2 className="font-bold text-lg uppercase tracking-widest text-primary">Now Playing</h2>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Share2 className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-8 pb-32 space-y-12">
        <div className="relative w-full max-w-sm aspect-square rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10 group">
          <Image
            src={songData.image}
            alt={songData.song}
            fill
            className="object-cover"
            priority
          />
        </div>

        <div className="text-center space-y-3 w-full max-w-lg">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 text-left">
              <h1 className="text-3xl font-bold line-clamp-1">{songData.song}</h1>
              <p className="text-xl text-muted-foreground line-clamp-1">{songData.primary_artists}</p>
            </div>
            <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80">
              <Heart className="w-7 h-7" />
            </Button>
          </div>
        </div>

        <div className="w-full max-w-2xl px-4">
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

        <div className="flex items-center gap-4">
          <Button 
            onClick={handleDownload}
            size="lg"
            className="rounded-full px-8 gap-2 bg-primary hover:bg-primary/90 shadow-lg"
          >
            <Download className="w-5 h-5" />
            Download Song
          </Button>
        </div>
      </main>
    </div>
  );
}
