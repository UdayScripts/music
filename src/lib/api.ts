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
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error searching music:", error);
    return [];
  }
}