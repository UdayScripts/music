"use client";

import React from "react";
import { Song } from "@/types/music";
import Image from "next/image";
import { Play } from "lucide-react";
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

  return (
    <div
      className={cn(
        "group cursor-pointer p-2.5 sm:p-3 rounded-[1.8rem] sm:rounded-[2rem] transition-all duration-300 glass-card hover:translate-y-[-4px]",
        isActive && "ring-2 ring-primary/30 bg-white/80"
      )}
      onClick={handleCardClick}
    >
      <div className="relative aspect-square rounded-[1.2rem] sm:rounded-[1.5rem] overflow-hidden shadow-sm mb-3">
        <Image
          src={song.image}
          alt={song.song}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 250px"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 flex items-center justify-center shadow-xl scale-90 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-4 h-4 sm:w-5 sm:h-5 text-primary fill-current ml-0.5" />
          </div>
        </div>
        {isActive && (
          <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 flex gap-0.5 sm:gap-1 h-3 sm:h-4 items-end bg-white/90 backdrop-blur px-1.5 sm:px-2 py-1 rounded-full shadow-sm">
            <div className="w-0.5 sm:w-1 bg-primary animate-[bounce_1s_infinite_-0.3s]" style={{ height: '40%' }} />
            <div className="w-0.5 sm:w-1 bg-primary animate-[bounce_1s_infinite_-0.1s]" style={{ height: '80%' }} />
            <div className="w-0.5 sm:w-1 bg-primary animate-[bounce_1s_infinite_-0.2s]" style={{ height: '60%' }} />
          </div>
        )}
      </div>
      <div className="px-1 space-y-0.5 sm:space-y-1">
        <h3 className={cn(
          "font-bold text-xs sm:text-sm truncate leading-tight",
          isActive ? "text-primary" : "text-foreground/90"
        )}>
          {song.song}
        </h3>
        <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate font-medium uppercase tracking-tight opacity-70">
          {song.primary_artists}
        </p>
      </div>
    </div>
  );
}
