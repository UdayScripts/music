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
    const results = data.data || data.results || (Array.isArray(data) ? data : []);
    
    return results.map((item: any, index: number) => {
      const songName = item.song || item.name || "Unknown Title";
      
      let artist = "Unknown Artist";
      if (item.primary_artists) {
        artist = item.primary_artists;
      } else if (item.primaryArtists) {
        artist = item.primaryArtists;
      } else if (item.artists?.primary && Array.isArray(item.artists.primary)) {
        artist = item.artists.primary.map((a: any) => a.name).join(', ');
      }

      const albumName = typeof item.album === 'string' ? item.album : (item.album?.name || "Unknown Album");
      
      let imageUrl = "";
      if (typeof item.image === 'string') {
        imageUrl = item.image;
      } else if (Array.isArray(item.image)) {
        imageUrl = item.image[item.image.length - 1]?.link || item.image[item.image.length - 1]?.url || "";
      }

      let mediaUrl = "";
      if (item.media_url) {
        mediaUrl = item.media_url;
      } else if (Array.isArray(item.downloadUrl)) {
        mediaUrl = item.downloadUrl[item.downloadUrl.length - 1]?.link || "";
      }

      // Ensure a stable ID. Fallback to a hash of the media URL or song+artist if ID is missing.
      const stableId = item.id || 
        (mediaUrl ? btoa(mediaUrl).substring(0, 16) : btoa(`${songName}-${artist}`).substring(0, 16));

      return {
        id: stableId,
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

export async function getSongById(id: string): Promise<Song | null> {
  // Since we only have a search API, we search for the ID or specific title.
  // In a real app, there'd be a dedicated /song/:id endpoint.
  const results = await searchMusic(id);
  return results.find(s => s.id === id) || results[0] || null;
}
