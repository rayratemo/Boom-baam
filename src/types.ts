/**
 * Types and interfaces for RhythmFlow Music Player.
 */

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  videoUrl?: string; // Optional music video URL
  duration: number; // in seconds
  genre: string;
  lyrics?: string;
  playsCount: number;
}

export interface Artist {
  id: string;
  name: string;
  avatarUrl: string;
  bio: string;
  followers: number;
  monthlyListeners: number;
  genres: string[];
  isFollowed?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  tracks: Track[];
  coverUrl: string;
  isCustom?: boolean; // User-created playlist
}

export interface HistoryItem {
  trackId: string;
  playedAt: string; // ISO string
}

export interface AIRecommendationRequest {
  recentHistory: Track[];
  favorites: Track[];
  selectedVibe: string; // e.g. "Chill Workout", "Cyberpunk Night"
  customPrompt?: string; // User's text vibe input
}

export interface AIRecommendationResponse {
  vibeAnalysis: string; // Dynamic AI review of the user's music alignment
  recommendedGenre: string;
  playlistTitle: string;
  playlistDescription: string;
  recommendedTracks: Array<{
    title: string;
    artistName: string;
    genre: string;
    whyRecommended: string;
    styleOrVibe: string;
  }>;
  curationTips: string;
}
