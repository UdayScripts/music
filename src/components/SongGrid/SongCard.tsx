"use client";

import React from "react";
import { Song } from "@/types/music";
import Image from "next/image";
import { Play, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useMusic } from "@/context/MusicContext";

interface SongCardProps {
  song: Song;
  isActive?: boolean;
  songs?: Song[];
}

export function SongCard({ song, isActive, songs = [] }: SongCardProps) {
  const router = useRouter();
  const { playSong } = useMusic();

  const handleCardClick = () => {
    // Set as current song immediately to prevent "wrong song" on navigation
    playSong(song, songs);
    router.push(`/playing/${song.id}`);
  };

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSong(song, songs);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(song.media_url, '_blank');
  };

  return (
    <Card
      className={cn(
        "group relative p-3 bg-white border-transparent hover:border-primary/10 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer overflow-hidden rounded-[1.5rem]",
        isActive && "bg-primary/5 border-primary/20 shadow-lg shadow-primary/5"
      )}
      onClick={handleCardClick}
    >
      <div className="relative aspect-square rounded-[1rem] overflow-hidden mb-3 shadow-sm bg-secondary/30">
        <Image
          src={song.image}
          alt={song.song}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 768px) 50vw, 250px"
        />
        
        {/* Play Overlay (Desktop) */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-center">
          <div 
            className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-2xl transform transition-transform hover:scale-110 active:scale-95"
            onClick={handlePlayClick}
          >
            <Play className="w-6 h-6 fill-current ml-1" />
          </div>
        </div>

        {/* Status indicator */}
        {isActive && (
          <div className="absolute bottom-2 left-2 flex gap-0.5 items-end h-4 px-2 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-black/5">
            <div className="w-0.5 bg-primary animate-[bounce_1s_infinite_-0.3s]" style={{ height: '50%' }} />
            <div className="w-0.5 bg-primary animate-[bounce_1s_infinite_-0.1s]" style={{ height: '90%' }} />
            <div className="w-0.5 bg-primary animate-[bounce_1s_infinite_-0.2s]" style={{ height: '70%' }} />
          </div>
        )}

        {/* Quick Download Button */}
        <Button
          size="icon"
          variant="secondary"
          className="absolute bottom-2 right-2 w-9 h-9 rounded-xl opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-xl bg-white hover:bg-white text-primary active:scale-90"
          onClick={handleDownload}
        >
          <Download className="w-4 h-4" />
        </Button>
      </div>
      <div className="space-y-0.5 px-1">
        <h3 className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors tracking-tight">
          {song.song}
        </h3>
        <p className="text-[11px] text-muted-foreground line-clamp-1 font-medium">
          {song.primary_artists}
        </p>
      </div>
    </Card>
  );
}
