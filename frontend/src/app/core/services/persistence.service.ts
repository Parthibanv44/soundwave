import { Injectable } from '@angular/core';

export interface PlayerState {
  currentSongId: number | null;
  queueIds: number[];
  queueIndex: number;
  progress: number;
  isPlaying: boolean;
}

@Injectable({ providedIn: 'root' })
export class PersistenceService {
  private readonly PLAYER_STATE_KEY = 'sw_player_state';
  private readonly LIKED_SONGS_KEY = 'sw_liked_songs';
  private readonly PLAYLISTS_KEY = 'sw_playlists';
  private readonly HISTORY_KEY = 'sw_history';

  // Save player state to localStorage
  savePlayerState(state: PlayerState): void {
    try {
      localStorage.setItem(this.PLAYER_STATE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save player state:', err);
    }
  }

  // Restore player state from localStorage
  restorePlayerState(): PlayerState | null {
    try {
      const stored = localStorage.getItem(this.PLAYER_STATE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (err) {
      console.error('Failed to restore player state:', err);
      return null;
    }
  }

  // Cache liked song IDs for quick lookups
  saveLikedSongs(songIds: number[]): void {
    try {
      localStorage.setItem(this.LIKED_SONGS_KEY, JSON.stringify(songIds));
    } catch (err) {
      console.error('Failed to save liked songs:', err);
    }
  }

  getLikedSongs(): number[] {
    try {
      const stored = localStorage.getItem(this.LIKED_SONGS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error('Failed to get liked songs:', err);
      return [];
    }
  }

  // Cache playlists
  savePlaylists(playlists: any[]): void {
    try {
      localStorage.setItem(this.PLAYLISTS_KEY, JSON.stringify(playlists));
    } catch (err) {
      console.error('Failed to save playlists:', err);
    }
  }

  getPlaylists(): any[] {
    try {
      const stored = localStorage.getItem(this.PLAYLISTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error('Failed to get playlists:', err);
      return [];
    }
  }

  // Cache history
  saveHistory(songs: any[]): void {
    try {
      localStorage.setItem(this.HISTORY_KEY, JSON.stringify(songs.slice(0, 50))); // Keep last 50
    } catch (err) {
      console.error('Failed to save history:', err);
    }
  }

  getHistory(): any[] {
    try {
      const stored = localStorage.getItem(this.HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error('Failed to get history:', err);
      return [];
    }
  }

  // Clear all stored data (for logout)
  clearAll(): void {
    try {
      localStorage.removeItem(this.PLAYER_STATE_KEY);
      localStorage.removeItem(this.LIKED_SONGS_KEY);
      localStorage.removeItem(this.PLAYLISTS_KEY);
      localStorage.removeItem(this.HISTORY_KEY);
    } catch (err) {
      console.error('Failed to clear persistence:', err);
    }
  }
}
