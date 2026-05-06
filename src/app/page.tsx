
"use client";

import React, { useState, useEffect } from "react";
import { Search, Music, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchMusic } from "@/lib/api";
import { Song } from "@/types/music";
import { SongCard } from "@/components/SongGrid/SongCard";
import { PlayerBar } from "@/components/AudioPlayer/PlayerBar";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function MelodyWave() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);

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

  const handleSongSelect = (song: Song) => {
    setCurrentSong(song);
  };

  const handleNext = () => {
    if (!currentSong) return;
    const currentIndex = results.findIndex(s => s.id === currentSong.id);
    if (currentIndex < results.length - 1) {
      setCurrentSong(results[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (!currentSong) return;
    const currentIndex = results.findIndex(s => s.id === currentSong.id);
    if (currentIndex > 0) {
      setCurrentSong(results[currentIndex - 1]);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Simple Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-card/30 border-r border-border p-6 space-y-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
            <Music className="text-primary-foreground w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">MelodyWave</h1>
        </div>

        <nav className="space-y-1">
          <button className="flex items-center gap-3 w-full px-3 py-2 rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Search className="w-5 h-5" />
            <span className="font-medium">Search</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative bg-gradient-to-b from-card/20 to-background">
        <header className="h-20 flex items-center px-6 md:px-10 sticky top-0 z-30 bg-background/50 backdrop-blur-md">
          <div className="relative flex-1 max-w-2xl mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for songs or artists..."
              className="pl-10 h-11 bg-muted/40 border-none focus-visible:ring-1 focus-visible:ring-primary rounded-full transition-all"
            />
          </div>
        </header>

        <ScrollArea className="flex-1 px-6 md:px-10 pb-32">
          {!query && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <Music className="w-12 h-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Your Music Journey Starts Here</h2>
                <p className="text-muted-foreground text-lg max-w-md">
                  Search for any track to play and download it instantly.
                </p>
              </div>
            </div>
          )}

          {query && (
            <div className="py-6 space-y-8">
              <div className="flex items-end justify-between">
                <h2 className="text-2xl font-bold">Search results for "{query}"</h2>
                {loading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />}
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {results.map((song) => (
                    <SongCard
                      key={song.id}
                      song={song}
                      isActive={currentSong?.id === song.id}
                      onClick={handleSongSelect}
                    />
                  ))}
                </div>
              ) : (
                !loading && (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-muted-foreground">No songs found. Try another search.</p>
                  </div>
                )
              )}
            </div>
          )}
        </ScrollArea>

        <PlayerBar 
          currentSong={currentSong} 
          onNext={handleNext}
          onPrev={handlePrev}
        />
      </main>
    </div>
  );
}
