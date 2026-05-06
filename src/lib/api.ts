import { Song } from "@/types/music";

const BASE_URL = "https://music.udayscriptsx.workers.dev/?query=";

export async function searchMusic(query: string): Promise<Song[]> {
  if (!query) return [];
  
  try {
    const response = await fetch(`${BASE_URL}${encodeURIComponent(query)}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch music: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // The workers.dev API usually returns an array of results directly or in a results property
    const results = Array.isArray(data) ? data : (data.results || []);
    
    return results.map((item: any) => ({
      id: item.id || Math.random().toString(36).substr(2, 9),
      song: item.song || item.name || "Unknown Title",
      album: item.album || (item.album?.name) || "Unknown Album",
      image: item.image || (Array.isArray(item.image) ? item.image[item.image.length - 1]?.link : ""),
      primary_artists: item.primary_artists || item.primaryArtists || "Unknown Artist",
      singers: item.singers || "",
      duration: item.duration || "0",
      media_preview_url: item.media_url || item.downloadUrl?.[0]?.link || "",
      media_url: item.media_url || (Array.isArray(item.downloadUrl) ? item.downloadUrl[item.downloadUrl.length - 1]?.link : ""),
      language: item.language || "unknown",
      year: item.year || "",
      album_url: item.album_url || item.album?.url || ""
    }));
    
  } catch (error) {
    console.error("Error searching music:", error);
    return [];
  }
}
