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
      
      if (currentSong?.id === songId) {
        setSongData(currentSong);
        setLoading(false);
        fetchedId.current = songId;
        return;
      }

      if (fetchedId.current === songId) return;
      
      setLoading(true);
      fetchedId.current = songId;
      
      try {
        const song = await getSongById(songId);
        if (song) {
          setSongData(song);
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
      <div className="fixed inset-0 bg-background/80 backdrop-blur-2xl p-8 flex flex-col items-center justify-center space-y-12 z-50">
        <Skeleton className="w-full max-w-sm aspect-square rounded-[3rem]" />
        <div className="space-y-4 w-full max-w-sm text-center">
          <Skeleton className="h-10 w-full rounded-2xl" />
          <Skeleton className="h-6 w-2/3 mx-auto rounded-2xl" />
        </div>
      </div>
    );
  }

  const activeSong = songData || currentSong;

  if (!activeSong) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center space-y-6 bg-background">
        <p className="text-muted-foreground text-lg font-medium">Song details could not be loaded</p>
        <Button onClick={() => router.push('/')} className="rounded-3xl h-14 px-10 text-base font-bold">Return to Search</Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background flex flex-col z-[60] overflow-hidden animate-in slide-in-from-bottom duration-700">
      <header className="px-6 py-4 flex items-center justify-between bg-transparent">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-12 w-12 bg-white/40 backdrop-blur-xl border border-white/60 text-foreground hover:bg-white/60">
          <ChevronDown className="w-7 h-7" />
        </Button>
        <div className="text-center">
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary mb-1">Now Playing</h2>
          <p className="text-xs font-bold text-foreground truncate max-w-[180px] opacity-70">{activeSong.album}</p>
        </div>
        <Button variant="ghost" size="icon" className="rounded-2xl h-12 w-12 bg-white/40 backdrop-blur-xl border border-white/60 text-foreground">
          <MoreVertical className="w-6 h-6" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start overflow-y-auto px-8 py-8 md:py-12">
        <div className="w-full max-w-md flex flex-col items-center gap-10 md:gap-12">
          {/* Main Album Art Card - Massive Glass Effect */}
          <div className="relative w-full aspect-square rounded-[3.5rem] overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] ring-1 ring-white/50 bg-white/20 p-2">
            <div className="relative w-full h-full rounded-[3rem] overflow-hidden shadow-inner">
              <Image
                src={activeSong.image}
                alt={activeSong.song}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 768px) 100vw, 512px"
              />
            </div>
          </div>

          <div className="w-full space-y-2 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-3xl md:text-4xl font-black truncate tracking-tight text-foreground leading-tight">{activeSong.song}</h1>
                <p className="text-lg md:text-xl text-primary font-bold truncate opacity-80">{activeSong.primary_artists}</p>
              </div>
              <div className="flex justify-center md:justify-end">
                <Button variant="ghost" size="icon" className="text-primary h-14 w-14 rounded-3xl bg-white/40 border border-white/60 shadow-xl backdrop-blur-xl hover:bg-white/60">
                  <Heart className="w-8 h-8" />
                </Button>
              </div>
            </div>
          </div>

          <div className="w-full bg-white/30 backdrop-blur-xl rounded-[2.5rem] p-6 border border-white/50 shadow-xl">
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

          <div className="w-full grid grid-cols-2 gap-4 mt-2 pb-12">
            <Button 
              onClick={handleDownload}
              size="lg"
              className="rounded-[2rem] h-16 text-lg font-black gap-3 bg-primary hover:bg-primary shadow-2xl shadow-primary/30 transition-all active:scale-95 border-b-4 border-black/10"
            >
              <Download className="w-6 h-6" />
              Download
            </Button>
            <Button 
              variant="secondary"
              size="lg"
              className="rounded-[2rem] h-16 text-lg font-black gap-3 bg-white/40 backdrop-blur-xl border border-white/60 hover:bg-white/60 shadow-xl transition-all active:scale-95"
            >
              <Share2 className="w-6 h-6" />
              Share
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}