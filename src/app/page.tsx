"use client";

import React, { useState, useEffect } from "react";
import { Search, Music, Sparkles, TrendingUp, Compass, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchMusic } from "@/lib/api";
import { Song } from "@/types/music";
import { SongCard } from "@/components/SongGrid/SongCard";
import { PlayerBar } from "@/components/AudioPlayer/PlayerBar";
import { DiscoveryPanel } from "@/components/AI/DiscoveryPanel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export default function MelodyWave() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [activeTab, setActiveTab] = useState("discover");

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

  const sidebarItems = [
    { id: 'discover', icon: Compass, label: 'Discover' },
    { id: 'trending', icon: TrendingUp, label: 'Trending' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'library', icon: Music, label: 'Your Library' },
    { id: 'liked', icon: Heart, label: 'Liked Songs' },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-accent/20">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border p-6 space-y-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Music className="text-primary-foreground w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">MelodyWave</h1>
        </div>

        <nav className="space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg transition-all duration-200 group ${
                activeTab === item.id 
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20' 
                  : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? '' : 'group-hover:text-accent transition-colors'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <DiscoveryPanel 
            currentSong={currentSong} 
            onSelectQuery={(q) => {
              setQuery(q);
              setActiveTab('search');
            }} 
          />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative bg-gradient-to-b from-primary/5 via-background to-background">
        {/* Header/Search Bar */}
        <header className="h-20 flex items-center px-6 md:px-10 justify-between gap-4 sticky top-0 z-30 bg-background/50 backdrop-blur-md">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for songs, artists, or albums..."
              className="pl-10 h-11 bg-muted/40 border-none focus-visible:ring-1 focus-visible:ring-primary rounded-full transition-all"
            />
          </div>
          <div className="flex items-center gap-3">
             <button className="w-10 h-10 rounded-full bg-muted/40 flex items-center justify-center hover:bg-muted transition-colors">
                <Sparkles className="w-5 h-5 text-accent" />
             </button>
             <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold">
               U
             </div>
          </div>
        </header>

        <ScrollArea className="flex-1 px-6 md:px-10 pb-32">
          {/* Welcome/Hero Section when no search results */}
          {!query && results.length === 0 && (
            <div className="py-10 space-y-12">
              <section className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                  <TrendingUp className="text-accent" />
                  Popular in MelodyWave
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {/* Placeholder popular songs would go here, fetching "Top Charts" */}
                  {[1,2,3,4,5].map((i) => (
                    <div key={i} className="animate-pulse space-y-3">
                      <div className="aspect-square bg-muted rounded-xl" />
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  ))}
                </div>
              </section>
              
              <section className="p-8 rounded-3xl bg-primary/10 border border-primary/20 relative overflow-hidden group">
                <div className="relative z-10 space-y-4 max-w-lg">
                  <span className="px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold uppercase tracking-widest">Featured</span>
                  <h3 className="text-4xl font-black">Experience Pure Audio Bliss</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    Search for your favorite tracks and let our AI discover similar sounds just for you.
                  </p>
                </div>
                <div className="absolute right-[-5%] bottom-[-20%] w-64 h-64 bg-accent/20 blur-[100px] rounded-full group-hover:scale-110 transition-transform duration-700" />
              </section>
            </div>
          )}

          {/* Search Results */}
          {query && (
            <div className="py-6 space-y-8">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mb-1">Search Results for</p>
                  <h2 className="text-4xl font-bold">"{query}"</h2>
                </div>
                {loading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-accent" />}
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
                  <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <div className="w-20 h-20 rounded-full bg-muted/40 flex items-center justify-center">
                      <Search className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl font-semibold">No results found</p>
                      <p className="text-muted-foreground">Try searching with different keywords</p>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </ScrollArea>

        {/* Player Bar Component */}
        <PlayerBar 
          currentSong={currentSong} 
          onNext={handleNext}
          onPrev={handlePrev}
        />
      </main>
    </div>
  );
}