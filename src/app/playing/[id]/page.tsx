"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";
import { getSongById } from "@/lib/api";
import { Song } from "@/types/music";
import Image from "next/image";
import { ChevronDown, Download, Share2, MoreHorizontal } from "lucide-react";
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
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchSong();
  }, [id, currentSong, playSong]);

  const activeSong = songData || currentSong;

  if (loading && !activeSong) {
    return (
      <div className="fixed inset-0 bg-background p-12 flex flex-col items-center justify-center space-y-12">
        <Skeleton className="w-full max-w-[300px] aspect-square rounded-[3rem]" />
        <div className="space-y-4 w-full max-w-[300px]">
          <Skeleton className="h-8 w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3 mx-auto rounded-xl" />
        </div>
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
        <Button variant="ghost" size="icon" className="rounded-2xl h-10 w-10">
          <MoreHorizontal className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center px-8 pb-12 overflow-y-auto">
        <div className="w-full max-w-sm flex flex-col items-center gap-10">
          <div className="relative w-full aspect-square rounded-[3.5rem] overflow-hidden shadow-2xl shadow-primary/10">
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
            <p className="text-primary font-semibold text-sm truncate opacity-80 uppercase tracking-wide">{activeSong.primary_artists}</p>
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

          <div className="w-full grid grid-cols-2 gap-4">
            <Button 
              onClick={() => window.open(activeSong.media_url, '_blank')}
              className="rounded-3xl h-14 font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
            >
              <Download className="w-5 h-5 mr-2" />
              Download
            </Button>
            <Button 
              variant="secondary"
              className="rounded-3xl h-14 font-bold bg-secondary hover:bg-secondary/80"
            >
              <Share2 className="w-5 h-5 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}