"use client";

import React, { useState, useEffect } from "react";
import { Search, Music, Play } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchMusic } from "@/lib/api";
import { Song } from "@/types/music";
import { SongCard } from "@/components/SongGrid/SongCard";
import { useMusic } from "@/context/MusicContext";

export default function MelodyWave() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentSong } = useMusic();

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const data = await searchMusic(searchQuery);
      setResults(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) performSearch(query);
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full px-6 py-6 bg-white/40 backdrop-blur-md">
        <div className="max-w-xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search music..."
            className="pl-11 h-12 bg-white/80 border-none rounded-2xl shadow-sm focus:ring-1 focus:ring-primary/20 transition-all text-base"
          />
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 pb-12">
        {!query && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
            <div className="w-24 h-24 rounded-3xl bg-primary/5 flex items-center justify-center">
              <Music className="w-10 h-10 text-primary/40" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground/80">Search your vibe</h1>
              <p className="text-muted-foreground text-sm max-w-[240px] mx-auto">
                Discover your next favorite track.
              </p>
            </div>
          </div>
        )}

        {query && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Results</h2>
              {loading && <div className="animate-pulse text-xs font-medium text-primary">Searching...</div>}
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {results.map((song) => (
                  <SongCard
                    key={song.id}
                    song={song}
                    isActive={currentSong?.id === song.id}
                    songs={results}
                  />
                ))}
              </div>
            ) : (
              !loading && (
                <div className="py-24 text-center">
                  <p className="text-muted-foreground text-sm">No results found.</p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}