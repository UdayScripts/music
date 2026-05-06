export interface Song {
  id: string;
  song: string;
  album: string;
  image: string;
  primary_artists: string;
  singers: string;
  duration: string;
  media_preview_url: string;
  media_url: string;
  language: string;
  year: string;
  album_url: string;
}

export type PlaybackStatus = 'playing' | 'paused' | 'stopped';