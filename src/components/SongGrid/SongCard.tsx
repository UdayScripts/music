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
        "group relative p-3 bg-white/40 backdrop-blur-md border-white/40 hover:bg-white/60 hover:border-white/60 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 cursor-pointer overflow-hidden rounded-[2rem] shadow-sm",
        isActive && "bg-primary/10 border-primary/30 shadow-xl shadow-primary/10 ring-1 ring-primary/20"
      )}
      onClick={handleCardClick}
    >
      <div className="relative w-full aspect-square rounded-[1.5rem] p-1 rgb-border-glow overflow-hidden mb-3 shadow-inner bg-black/5">
        <div className="relative w-full h-full rounded-[1.2rem] overflow-hidden">
          <Image
            src={song.image}
            alt={song.song}
            fill
            className="object-cover transition-transform duration-1000 group-hover:scale-110"
            sizes="(max-width: 768px) 50vw, 250px"
          />
          
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex items-center justify-center backdrop-blur-[2px]">
            <div 
              className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-xl flex items-center justify-center text-primary shadow-2xl transform transition-transform hover:scale-110 active:scale-95 border border-white/50"
              onClick={handlePlayClick}
            >
              <Play className="w-7 h-7 fill-current ml-1" />
            </div>
          </div>

          {isActive && (
            <div className="absolute bottom-3 left-3 flex gap-0.5 items-end h-5 px-2.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white/50 shadow-sm">
              <div className="w-0.5 bg-primary animate-[bounce_1s_infinite_-0.3s]" style={{ height: '50%' }} />
              <div className="w-0.5 bg-primary animate-[bounce_1s_infinite_-0.1s]" style={{ height: '90%' }} />
              <div className="w-0.5 bg-primary animate-[bounce_1s_infinite_-0.2s]" style={{ height: '70%' }} />
            </div>
          )}
        </div>

        <Button
          size="icon"
          variant="secondary"
          className="absolute bottom-4 right-4 w-10 h-10 rounded-2xl opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-all shadow-xl bg-white/90 hover:bg-white text-primary active:scale-90 border border-white/50 backdrop-blur-xl z-10"
          onClick={handleDownload}
        >
          <Download className="w-5 h-5" />
        </Button>
      </div>
      <div className="space-y-0.5 px-2 pb-1">
        <h3 className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors tracking-tight text-foreground/90">
          {song.song}
        </h3>
        <p className="text-[11px] text-muted-foreground line-clamp-1 font-semibold uppercase tracking-wide opacity-80">
          {song.primary_artists}
        </p>
      </div>
    </Card>
  );
}