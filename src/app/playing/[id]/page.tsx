
"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { getSongById } from "@/lib/api";
import { Song } from "@/types/music";
import Image from "next/image";
import { ChevronDown, Download, Share2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Controls } from "@/components/AudioPlayer/Controls";
import { Skeleton } from "@/components/ui/skeleton";
import { Visualizer } from "@/components/AudioPlayer/Visualizer";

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
        <Skeleton className="w-full max-w-[280px] aspect-square rounded-[2.5rem]" />
        <div className="space-y-4 w-full max-w-[280px] text-center">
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
      <header className="px-6 py-4 flex items-center justify-between bg-transparent flex-shrink-0">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-10 w-10 bg-white/40 backdrop-blur-xl border border-white/60 text-foreground hover:bg-white/60">
          <ChevronDown className="w-6 h-6" />
        </Button>
        <div className="text-center">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-0.5">Now Playing</h2>
          <p className="text-[11px] font-bold text-foreground truncate max-w-[150px] opacity-70">{activeSong.album}</p>
        </div>
        <Button variant="ghost" size="icon" className="rounded-2xl h-10 w-10 bg-white/40 backdrop-blur-xl border border-white/60 text-foreground">
          <MoreVertical className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center overflow-y-auto px-6 py-4">
        <div className="w-full max-w-sm flex flex-col items-center gap-6">
          {/* Reverted to a simpler RGB Border Poster */}
          <Visualizer className="w-full max-w-[280px] sm:max-w-[320px] aspect-square">
            <div className="relative w-full h-full rounded-[2.5rem] p-1.5 rgb-border-glow shadow-2xl">
              <div className="relative w-full h-full rounded-[2.2rem] overflow-hidden bg-white/20">
                <Image
                  src={activeSong.image}
                  alt={activeSong.song}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 280px, 512px"
                />
              </div>
            </div>
          </Visualizer>

          <div className="w-full space-y-1 text-center px-4">
            <h1 className="text-xl md:text-2xl font-black truncate tracking-tight text-foreground leading-tight">{activeSong.song}</h1>
            <p className="text-sm md:text-base text-primary font-bold truncate opacity-80">{activeSong.primary_artists}</p>
          </div>

          <div className="w-full bg-white/30 backdrop-blur-xl rounded-[2rem] p-4 md:p-6 border border-white/50 shadow-xl mt-2">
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

          <div className="w-full grid grid-cols-2 gap-3 pb-8 mt-2">
            <Button 
              onClick={handleDownload}
              size="lg"
              className="rounded-[1.5rem] h-14 text-base font-black gap-2 bg-primary hover:bg-primary shadow-xl shadow-primary/20 transition-all active:scale-95 border-b-4 border-black/10"
            >
              <Download className="w-5 h-5" />
              Download
            </Button>
            <Button 
              variant="secondary"
              size="lg"
              className="rounded-[1.5rem] h-14 text-base font-black gap-2 bg-white/40 backdrop-blur-xl border border-white/60 hover:bg-white/60 shadow-lg transition-all active:scale-95"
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
