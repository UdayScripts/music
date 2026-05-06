"use client";

import React, { useState, useEffect } from "react";
import { Search, Music, Loader2, Clock, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchMusic } from "@/lib/api";
import { Song } from "@/types/music";
import { SongCard } from "@/components/SongGrid/SongCard";
import { useMusic } from "@/context/MusicContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function MelodyWave() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentSong, history, clearHistory } = useMusic();

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }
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
      if (query) {
        performSearch(query);
      } else {
        setResults([]);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full px-4 sm:px-6 py-4 sm:py-6 bg-white/40 backdrop-blur-xl border-b border-white/20">
        <div className="max-w-2xl mx-auto relative group">
          <div className="absolute inset-0 bg-primary/5 blur-xl rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
          <div className="relative">
            <Search className={cn(
              "absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors",
              loading ? "text-primary animate-pulse" : "text-muted-foreground/60"
            )} />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artists, songs..."
              className="pl-11 h-12 bg-white/60 border-none rounded-2xl shadow-sm ring-1 ring-black/5 focus:ring-primary/20 transition-all text-base"
            />
            {loading && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" />
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 pb-24">
        {!query && (
          <div className="space-y-12 py-8 animate-in fade-in duration-700">
            {/* Listening History Section */}
            {history.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary/60" />
                    <h2 className="text-xl font-bold text-foreground/80">Recently Played</h2>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={clearHistory}
                    className="text-muted-foreground/40 hover:text-destructive hover:bg-destructive/5 rounded-full h-8"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 md:gap-8">
                  {history.map((song) => (
                    <SongCard
                      key={`history-${song.id}`}
                      song={song}
                      isActive={currentSong?.id === song.id}
                      songs={history}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Empty State */}
            {history.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 sm:py-32 text-center space-y-8">
                <div className="relative">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[1.8rem] sm:rounded-[2rem] glass-card flex items-center justify-center">
                    <Music className="w-8 h-8 sm:w-10 sm:h-10 text-primary/40" />
                  </div>
                  <div className="absolute inset-0 blur-3xl bg-primary/10 rounded-full -z-10" />
                </div>
                <div className="space-y-3 px-6">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground/80">Search your vibe</h1>
                  <p className="text-muted-foreground text-sm max-w-[280px] mx-auto font-medium opacity-70">
                    Discover your next favorite track with our refined glass interface.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {query && (
          <div className="space-y-6 sm:space-y-8 mt-6 sm:mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-lg sm:text-xl font-bold text-foreground/80">
                {results.length > 0 ? "Top Results" : "Search Results"}
              </h2>
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 md:gap-8">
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
                  <p className="text-muted-foreground text-sm font-medium">No results found for your search.</p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
