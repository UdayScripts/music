"use client";

import React, { useState, useEffect } from "react";
import { Search, Music, Play, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchMusic } from "@/lib/api";
import { Song } from "@/types/music";
import { SongCard } from "@/components/SongGrid/SongCard";
import { ScrollArea } from "@/components/ui/scroll-area";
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
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Search Header */}
      <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 py-4 md:px-8">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg">
              <Music className="text-primary-foreground w-5 h-5" />
            </div>
          </div>
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Artists, songs, or albums"
              className="pl-11 h-12 bg-secondary/50 border-transparent focus:bg-background focus:border-primary/20 rounded-2xl transition-all shadow-none"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-6">
        {!query && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="relative">
              <div className="w-32 h-32 rounded-3xl bg-primary/5 flex items-center justify-center">
                <Music className="w-16 h-16 text-primary" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 rounded-2xl bg-white shadow-xl flex items-center justify-center">
                <Play className="w-6 h-6 text-primary fill-current" />
              </div>
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight">Search your vibe</h1>
              <p className="text-muted-foreground text-lg max-w-xs mx-auto">
                Discover millions of tracks. Play instantly, download for later.
              </p>
            </div>
          </div>
        )}

        {query && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Results for "{query}"</h2>
              {loading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />}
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
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                  <p>No results found. Try something else.</p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}