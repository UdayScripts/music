"use client";

import React, { useState } from "react";
import { Song } from "@/types/music";
import { aiSongDiscovery, AISongDiscoveryOutput } from "@/ai/flows/ai-song-discovery";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DiscoveryPanelProps {
  currentSong: Song | null;
  onSelectQuery: (query: string) => void;
}

export function DiscoveryPanel({ currentSong, onSelectQuery }: DiscoveryPanelProps) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AISongDiscoveryOutput | null>(null);

  const handleDiscovery = async () => {
    if (!currentSong) return;
    setLoading(true);
    try {
      const result = await aiSongDiscovery({
        songTitle: currentSong.song,
        artistName: currentSong.primary_artists,
        albumName: currentSong.album,
        genre: currentSong.language,
      });
      setSuggestions(result);
    } catch (error) {
      console.error("Discovery error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!currentSong) return null;

  return (
    <Card className={cn("glass-card border-none rounded-[2rem] overflow-hidden")}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Discovery
          </CardTitle>
          <p className="text-xs text-muted-foreground">Inspired by {currentSong.song}</p>
        </div>
        {!suggestions && (
          <Button 
            size="sm" 
            onClick={handleDiscovery} 
            disabled={loading}
            className="rounded-full bg-primary/10 text-primary hover:bg-primary/20 border-none minimal-button"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Explore"}
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 px-1">Related Artists</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.suggestedArtists.map((artist) => (
                  <Badge 
                    key={artist} 
                    variant="secondary" 
                    className="cursor-pointer bg-white/40 hover:bg-white/60 text-foreground/80 rounded-full px-3 py-1 border-white/50"
                    onClick={() => onSelectQuery(artist)}
                  >
                    {artist}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 px-1">Suggested Searches</p>
              <div className="grid gap-2">
                {suggestions.searchQueries.map((query) => (
                  <button
                    key={query}
                    onClick={() => onSelectQuery(query)}
                    className="text-left text-sm p-3 rounded-2xl bg-white/30 hover:bg-white/50 flex items-center justify-between group transition-all border border-white/40"
                  >
                    <span className="font-medium text-foreground/80">{query}</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all translate-x-[-4px] group-hover:translate-x-0 text-primary" />
                  </button>
                ))}
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full text-xs text-muted-foreground hover:text-primary rounded-full"
              onClick={() => setSuggestions(null)}
            >
              Reset Suggestions
            </Button>
          </div>
        ) : (
          !loading && <p className="text-sm text-center text-muted-foreground py-6 font-medium opacity-60">Get AI recommendations based on your vibe</p>
        )}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="relative">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <div className="absolute inset-0 blur-xl bg-primary/20 rounded-full" />
            </div>
            <p className="text-sm font-medium text-muted-foreground animate-pulse">Analyzing the frequency...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}