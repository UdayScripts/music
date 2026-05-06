import { Song } from "@/types/music";

const BASE_URL = "https://saavn.dev/api/search/songs?query=";

export async function searchMusic(query: string): Promise<Song[]> {
  if (!query) return [];
  
  try {
    const response = await fetch(`${BASE_URL}${encodeURIComponent(query)}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch music: ${response.statusText}`);
    }
    
    const json = await response.json();
    
    // Check if the API returned a successful structure
    if (json.status === "success" && json.data && Array.isArray(json.data.results)) {
      return json.data.results.map((item: any) => ({
        id: item.id,
        song: item.name || "Unknown Title",
        album: item.album?.name || "Unknown Album",
        image: item.image?.[item.image.length - 1]?.link || item.image?.[0]?.link || "",
        primary_artists: item.primaryArtists || "Unknown Artist",
        singers: item.singers || "",
        duration: item.duration || "0",
        media_preview_url: item.downloadUrl?.[0]?.link || "",
        media_url: item.downloadUrl?.[item.downloadUrl.length - 1]?.link || "",
        language: item.language || "unknown",
        year: item.year || "",
        album_url: item.album?.url || ""
      }));
    }
    
    return [];
  } catch (error) {
    // We log to the console for developer debugging, but handle it gracefully for the UI
    console.error("Error searching music:", error);
    return [];
  }
}
