"use client";

import React, { useState, useEffect } from "react";
import { Search, Music, Loader2, Clock, Trash2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchMusic } from "@/lib/api";
import { Song } from "@/types/music";
import { SongCard } from "@/components/SongGrid/SongCard";
import { useMusic } from "@/context/MusicContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { WelcomePopup } from "@/components/WelcomePopup";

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
      // Small delay to make the transition feel more intentional and less jarring
      setTimeout(() => setLoading(false), 300);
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
      <WelcomePopup />
      
      <header className="sticky top-0 z-40 w-full px-4 sm:px-6 py-4 sm:py-6 bg-white/40 backdrop-blur-xl border-b border-white/20">
        <div className="max-w-2xl mx-auto relative group">
          {/* Animated glow background for the search bar */}
          <div className={cn(
            "absolute inset-0 bg-primary/5 blur-2xl rounded-2xl transition-all duration-700",
            loading ? "opacity-100 scale-105" : "opacity-0 scale-100 group-focus-within:opacity-100"
          )} />
          
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center">
              <Search className={cn(
                "w-4 h-4 transition-all duration-500",
                loading ? "text-primary scale-125 rotate-12" : "text-muted-foreground/60"
              )} />
              {loading && (
                <div className="absolute inset-0 bg-primary/20 blur-md rounded-full animate-pulse" />
              )}
            </div>
            
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artists, songs..."
              className="pl-11 pr-12 h-12 bg-white/60 border-none rounded-2xl shadow-sm ring-1 ring-black/5 focus:ring-primary/20 transition-all text-base"
            />
            
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              {loading ? (
                <div className="relative">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  <div className="absolute inset-0 blur-lg bg-primary/30 rounded-full animate-pulse" />
                </div>
              ) : query && (
                <Sparkles className="w-4 h-4 text-primary/40 animate-pulse" />
              )}
            </div>
          </div>
          
          {/* Subtle loading progress line */}
          <div className={cn(
            "absolute bottom-0 left-4 right-4 h-[2px] bg-primary/10 rounded-full overflow-hidden transition-opacity duration-300",
            loading ? "opacity-100" : "opacity-0"
          )}>
            <div className="h-full bg-primary animate-[shimmer_2s_infinite] w-1/3 rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]" />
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
          <div className={cn(
            "space-y-6 sm:space-y-8 mt-6 sm:mt-8 transition-all duration-700",
            loading ? "opacity-50 blur-[2px] scale-[0.99]" : "opacity-100 blur-0 scale-100 animate-in fade-in slide-in-from-bottom-4"
          )}>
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
      
      <style jsx global>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
}
