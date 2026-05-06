import { Song } from "@/types/music";

const BASE_URL = "https://jiosaavan-seven.vercel.app/song/?query=";

export async function searchMusic(query: string): Promise<Song[]> {
  if (!query) return [];
  
  try {
    const response = await fetch(`${BASE_URL}${encodeURIComponent(query)}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch music: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // This API usually returns results in a 'data' property
    const results = data.data || data.results || (Array.isArray(data) ? data : []);
    
    return results.map((item: any) => {
      // Robust mapping for different API variations
      const songName = item.song || item.name || "Unknown Title";
      
      // Handle artists which can be a string or an object
      let artist = "Unknown Artist";
      if (item.primary_artists) {
        artist = item.primary_artists;
      } else if (item.primaryArtists) {
        artist = item.primaryArtists;
      } else if (item.artists?.primary && Array.isArray(item.artists.primary)) {
        artist = item.artists.primary.map((a: any) => a.name).join(', ');
      }

      // Handle album which can be a string or an object
      const albumName = typeof item.album === 'string' ? item.album : (item.album?.name || "Unknown Album");
      
      // Image handling - prefer high quality
      let imageUrl = "";
      if (typeof item.image === 'string') {
        imageUrl = item.image;
      } else if (Array.isArray(item.image)) {
        imageUrl = item.image[item.image.length - 1]?.link || item.image[item.image.length - 1]?.url || item.image[0]?.link || "";
      }

      // Media URL handling for playback and download
      let mediaUrl = "";
      if (item.media_url) {
        mediaUrl = item.media_url;
      } else if (Array.isArray(item.downloadUrl)) {
        // Prefer the highest quality download link (usually the last one)
        mediaUrl = item.downloadUrl[item.downloadUrl.length - 1]?.link || item.downloadUrl[item.downloadUrl.length - 1]?.url || "";
      }

      return {
        id: item.id || Math.random().toString(36).substr(2, 9),
        song: songName,
        album: albumName,
        image: imageUrl,
        primary_artists: artist,
        singers: item.singers || "",
        duration: item.duration || "0",
        media_preview_url: mediaUrl,
        media_url: mediaUrl,
        language: item.language || "unknown",
        year: item.year || "",
        album_url: item.album_url || item.album?.url || ""
      };
    });
    
  } catch (error) {
    console.error("Error searching music:", error);
    return [];
  }
}
