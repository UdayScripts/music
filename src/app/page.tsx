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
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Search Header - Glassy */}
      <header className="sticky top-0 z-40 w-full bg-white/60 backdrop-blur-2xl border-b border-white/30 px-4 py-4 md:px-8 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Music className="text-primary-foreground w-6 h-6" />
            </div>
          </div>
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Artists, songs, or albums"
              className="pl-12 h-14 bg-white/40 border-white/40 focus:bg-white/60 focus:border-primary/30 rounded-3xl transition-all shadow-none text-base placeholder:text-muted-foreground/60"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-8">
        {!query && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-10 animate-in fade-in zoom-in duration-700">
            <div className="relative">
              <div className="w-40 h-40 rounded-[3rem] bg-white/40 backdrop-blur-xl border border-white/60 shadow-2xl flex items-center justify-center group hover:scale-105 transition-transform duration-500">
                <Music className="w-20 h-20 text-primary group-hover:rotate-12 transition-transform duration-500" />
              </div>
              <div className="absolute -bottom-4 -right-4 w-16 h-16 rounded-3xl bg-primary shadow-2xl shadow-primary/30 flex items-center justify-center border-4 border-background">
                <Play className="w-8 h-8 text-white fill-current" />
              </div>
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Search your vibe</h1>
              <p className="text-muted-foreground text-xl max-w-sm mx-auto font-medium">
                Discover millions of tracks. Play instantly, download for later.
              </p>
            </div>
          </div>
        )}

        {query && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight">Results for <span className="text-primary">"{query}"</span></h2>
              {loading && <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />}
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 md:gap-8">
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
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-20 h-20 rounded-full bg-secondary/50 flex items-center justify-center mb-6">
                    <Search className="w-10 h-10 text-muted-foreground/40" />
                  </div>
                  <p className="text-lg text-muted-foreground font-medium">No results found. Try something else.</p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}