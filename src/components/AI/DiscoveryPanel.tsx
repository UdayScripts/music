"use client";

import React, { useState } from "react";
import { Song } from "@/types/music";
import { aiSongDiscovery, AISongDiscoveryOutput } from "@/ai/flows/ai-song-discovery";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
    <Card className="bg-primary/5 border-primary/20 shadow-none">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            AI Discovery
          </CardTitle>
          <p className="text-xs text-muted-foreground">Find music similar to {currentSong.song}</p>
        </div>
        {!suggestions && (
          <Button 
            size="sm" 
            onClick={handleDiscovery} 
            disabled={loading}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Explore"}
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Related Artists</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.suggestedArtists.map((artist) => (
                  <Badge 
                    key={artist} 
                    variant="secondary" 
                    className="cursor-pointer hover:bg-accent/20"
                    onClick={() => onSelectQuery(artist)}
                  >
                    {artist}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Suggested Searches</p>
              <div className="grid gap-2">
                {suggestions.searchQueries.map((query) => (
                  <button
                    key={query}
                    onClick={() => onSelectQuery(query)}
                    className="text-left text-sm p-2 rounded-md hover:bg-white/5 flex items-center justify-between group transition-colors"
                  >
                    <span>{query}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full text-xs text-muted-foreground hover:text-accent"
              onClick={() => setSuggestions(null)}
            >
              Reset Suggestions
            </Button>
          </div>
        ) : (
          !loading && <p className="text-sm text-center text-muted-foreground py-4">Click explore to get AI recommendations</p>
        )}
        {loading && (
          <div className="flex flex-col items-center justify-center py-8 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
            <p className="text-sm text-muted-foreground animate-pulse">Analyzing vibes...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}