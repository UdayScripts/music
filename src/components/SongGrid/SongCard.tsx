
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
  onClick?: (song: Song) => void;
  songs?: Song[];
}

export function SongCard({ song, isActive, onClick, songs = [] }: SongCardProps) {
  const router = useRouter();
  const { playSong } = useMusic();

  const handleCardClick = () => {
    if (onClick) {
      onClick(song);
    } else {
      router.push(`/playing/${song.id}`);
    }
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
        "group relative p-3 bg-card/40 border-none hover:bg-card/80 transition-all duration-300 cursor-pointer overflow-hidden",
        isActive && "bg-primary/10 ring-1 ring-primary/50"
      )}
      onClick={handleCardClick}
    >
      <div className="relative aspect-square rounded-md overflow-hidden mb-3">
        <Image
          src={song.image}
          alt={song.song}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        
        {/* Play Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div 
            className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-xl transform transition-transform hover:scale-110"
            onClick={handlePlayClick}
          >
            <Play className="w-6 h-6 fill-current ml-1" />
          </div>
        </div>

        {/* Quick Download Button */}
        <Button
          size="icon"
          variant="secondary"
          className="absolute bottom-2 right-2 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          onClick={handleDownload}
        >
          <Download className="w-4 h-4" />
        </Button>

        {isActive && (
          <div className="absolute top-2 right-2 flex gap-1 items-end h-3">
            <div className="w-1 bg-primary animate-bounce [animation-delay:-0.3s]" style={{ height: '60%' }} />
            <div className="w-1 bg-primary animate-bounce [animation-delay:-0.1s]" style={{ height: '100%' }} />
            <div className="w-1 bg-primary animate-bounce [animation-delay:-0.2s]" style={{ height: '80%' }} />
          </div>
        )}
      </div>
      <div className="space-y-1">
        <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
          {song.song}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {song.primary_artists}
        </p>
      </div>
    </Card>
  );
}
