import { Injectable, signal } from '@angular/core';
import { Song, Playlist } from '../models/models';
import { ApiService } from './api.service';
import { PersistenceService } from './persistence.service';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  // Signals for reactive state
  private _likedSongs = signal<Song[]>([]);
  private _likedSongIds = signal<Set<number>>(new Set());
  private _playlists = signal<Playlist[]>([]);
  private _history = signal<Song[]>([]);
  private _isLoadingLikes = signal<boolean>(false);
  private _isLoadingPlaylists = signal<boolean>(false);
  private _isLoadingHistory = signal<boolean>(false);

  // Readonly signals exposed to components
  readonly likedSongs = this._likedSongs.asReadonly();
  readonly likedSongIds = this._likedSongIds.asReadonly();
  readonly playlists = this._playlists.asReadonly();
  readonly history = this._history.asReadonly();
  readonly isLoadingLikes = this._isLoadingLikes.asReadonly();
  readonly isLoadingPlaylists = this._isLoadingPlaylists.asReadonly();
  readonly isLoadingHistory = this._isLoadingHistory.asReadonly();

  constructor(
    private api: ApiService,
    private persistence: PersistenceService
  ) {
    // Restore from cache on init
    this.restoreFromCache();
  }

  // Initialize cache from localStorage
  private restoreFromCache(): void {
    const likedSongIds = this.persistence.getLikedSongs();
    this._likedSongIds.set(new Set(likedSongIds));

    const playlists = this.persistence.getPlaylists();
    this._playlists.set(playlists);

    const history = this.persistence.getHistory();
    this._history.set(history);
  }

  // Load liked songs from API
  loadLikedSongs(): void {
    if (this._isLoadingLikes()) return; // Prevent duplicate requests
    
    this._isLoadingLikes.set(true);
    this.api.getLikedSongs().subscribe({
      next: (songs) => {
        this._likedSongs.set(songs);
        const ids = songs.map(s => s.id);
        this._likedSongIds.set(new Set(ids));
        this.persistence.saveLikedSongs(ids);
        this._isLoadingLikes.set(false);
      },
      error: (err) => {
        console.error('Failed to load liked songs:', err);
        this._isLoadingLikes.set(false);
      }
    });
  }

  // Load playlists from API
  loadPlaylists(): void {
    if (this._isLoadingPlaylists()) return;
    
    this._isLoadingPlaylists.set(true);
    this.api.getMyPlaylists().subscribe({
      next: (playlists) => {
        this._playlists.set(playlists);
        this.persistence.savePlaylists(playlists);
        this._isLoadingPlaylists.set(false);
      },
      error: (err) => {
        console.error('Failed to load playlists:', err);
        this._isLoadingPlaylists.set(false);
      }
    });
  }

  // Load history from API
  loadHistory(): void {
    if (this._isLoadingHistory()) return;
    
    this._isLoadingHistory.set(true);
    this.api.getHistory(50).subscribe({
      next: (songs) => {
        this._history.set(songs);
        this.persistence.saveHistory(songs);
        this._isLoadingHistory.set(false);
      },
      error: (err) => {
        console.error('Failed to load history:', err);
        this._isLoadingHistory.set(false);
      }
    });
  }

  // Like a song
  likeSong(song: Song): void {
    // Optimistic update
    const currentIds = this._likedSongIds();
    currentIds.add(song.id);
    this._likedSongIds.set(new Set(currentIds));

    const currentSongs = this._likedSongs();
    if (!currentSongs.find(s => s.id === song.id)) {
      this._likedSongs.set([song, ...currentSongs]);
    }

    // API call
    this.api.likeSong(song.id).subscribe({
      next: () => {
        this.persistence.saveLikedSongs(Array.from(this._likedSongIds()));
      },
      error: (err) => {
        console.error('Failed to like song:', err);
        // Revert optimistic update
        const ids = this._likedSongIds();
        ids.delete(song.id);
        this._likedSongIds.set(new Set(ids));
      }
    });
  }

  // Unlike a song
  unlikeSong(songId: number): void {
    // Optimistic update
    const currentIds = this._likedSongIds();
    currentIds.delete(songId);
    this._likedSongIds.set(new Set(currentIds));

    this._likedSongs.set(this._likedSongs().filter(s => s.id !== songId));

    // API call
    this.api.unlikeSong(songId).subscribe({
      next: () => {
        this.persistence.saveLikedSongs(Array.from(this._likedSongIds()));
      },
      error: (err) => {
        console.error('Failed to unlike song:', err);
        // Revert - reload to get fresh state
        this.loadLikedSongs();
      }
    });
  }

  // Check if song is liked
  isLiked(songId: number): boolean {
    return this._likedSongIds().has(songId);
  }

  // Create playlist
  createPlaylist(name: string, description?: string): void {
    this.api.createPlaylist(name, description).subscribe({
      next: (playlist) => {
        this._playlists.set([playlist, ...this._playlists()]);
        this.persistence.savePlaylists(this._playlists());
      },
      error: (err) => {
        console.error('Failed to create playlist:', err);
      }
    });
  }

  // Add song to recently played
  addToHistory(song: Song): void {
    const currentHistory = this._history();
    
    // Remove if already exists (avoid duplicates at top)
    const filtered = currentHistory.filter(s => s.id !== song.id);
    
    // Add to beginning
    this._history.set([song, ...filtered.slice(0, 49)]);
    this.persistence.saveHistory(this._history());

    // Also track in backend (fire and forget)
    this.api.getHistory().subscribe(); // Simple call to trigger backend tracking
  }

  // Clear all cache (for logout)
  clearCache(): void {
    this._likedSongs.set([]);
    this._likedSongIds.set(new Set());
    this._playlists.set([]);
    this._history.set([]);
    this.persistence.clearAll();
  }
}
