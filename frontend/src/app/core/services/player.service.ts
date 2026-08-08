import { Injectable, signal, computed, inject } from '@angular/core';
import { Song } from '../models/models';
import { environment } from '../../../environments/environment';
import { PersistenceService, PlayerState as SavedPlayerState } from './persistence.service';
import { LibraryService } from './library.service';

export type PlayerState = 'playing' | 'paused' | 'stopped' | 'loading';

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private audio: HTMLAudioElement | null = null;
  private audioListenersAttached = false;
  private persistence = inject(PersistenceService);
  private library = inject(LibraryService);
  private songsById: Map<number, Song> = new Map();
  private lastTrackedSongId: number | null = null;

  // Signal-based state
  private _currentSong = signal<Song | null>(null);
  private _queue = signal<Song[]>([]);
  private _queueIndex = signal<number>(0);
  private _state = signal<PlayerState>('stopped');
  private _progress = signal<number>(0);
  private _volume = signal<number>(0.8);
  private _duration = signal<number>(0);
  private _isShuffled = signal<boolean>(false);
  private _isRepeating = signal<boolean>(false);

  readonly currentSong = this._currentSong.asReadonly();
  readonly queue = this._queue.asReadonly();
  readonly state = this._state.asReadonly();
  readonly progress = this._progress.asReadonly();
  readonly volume = this._volume.asReadonly();
  readonly duration = this._duration.asReadonly();
  readonly isPlaying = computed(() => this._state() === 'playing');
  readonly isShuffled = this._isShuffled.asReadonly();
  readonly isRepeating = this._isRepeating.asReadonly();
  readonly progressPercent = computed(() =>
    this._duration() > 0 ? (this._progress() / this._duration()) * 100 : 0
  );

  constructor() {}

  // Called from player-bar component after it's rendered
  setAudioElement(audioElement: HTMLAudioElement): void {
    if (this.audio === audioElement) return;
    this.audio = audioElement;
    this.audio.volume = this._volume();
    this.initAudioListeners();
  }

  private getAudioElement(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.crossOrigin = 'anonymous';
      this.audio.volume = this._volume();
      this.initAudioListeners();
    }
    return this.audio;
  }

  private initAudioListeners(): void {
    if (!this.audio || this.audioListenersAttached) return;
    this.audioListenersAttached = true;

    this.audio.addEventListener('timeupdate', () => {
      if (this.audio) this._progress.set(this.audio.currentTime);
    });
    this.audio.addEventListener('durationchange', () => {
      if (this.audio) this._duration.set(this.audio.duration || 0);
    });
    this.audio.addEventListener('playing', () => {
      this._state.set('playing');
      this.savePlayerState();
    });
    this.audio.addEventListener('pause', () => {
      this._state.set('paused');
      this.savePlayerState();
    });
    this.audio.addEventListener('ended', () => this.onSongEnded());
    this.audio.addEventListener('waiting', () => this._state.set('loading'));
    this.audio.addEventListener('canplay', () => this.onAudioCanPlay());
    this.audio.addEventListener('error', (event) => this.onAudioError(event));
  }

  onAudioCanPlay(): void {
    console.log('Audio can play - playback ready');
  }

  onAudioError(event: Event): void {
    console.error('Audio error event:', {
      code: this.audio?.error?.code,
      message: this.audio?.error?.message,
      url: this.audio?.src,
      networkState: this.audio?.networkState,
      readyState: this.audio?.readyState
    });
    this._state.set('stopped');
  }

  private onSongEnded(): void {
    const song = this._currentSong();
    if (song && song.id !== this.lastTrackedSongId) {
      this.lastTrackedSongId = song.id;
      this.library.addToHistory(song);
    }
    this.next();
  }

  private savePlayerState(): void {
    const current = this._currentSong();
    const queue = this._queue();
    const state: SavedPlayerState = {
      currentSongId: current?.id ?? null,
      queueIds: queue.map(s => s.id),
      queueIndex: this._queueIndex(),
      progress: this._progress(),
      isPlaying: this._state() === 'playing'
    };
    this.persistence.savePlayerState(state);
  }

  playSong(song: Song, queue?: Song[]): void {
    if (!this.audio) {
      console.error('Audio element not initialized');
      return;
    }
    if (queue) {
      this._queue.set(queue);
      this._queueIndex.set(queue.findIndex(s => s.id === song.id));
      queue.forEach(s => this.songsById.set(s.id, s));
    }
    this._currentSong.set(song);
    this.songsById.set(song.id, song);
    this._state.set('loading');
    this.lastTrackedSongId = null;
    
    const streamUrl = `${environment.apiUrl}/songs/${song.id}/stream`;
    console.log('Loading audio from:', streamUrl, 'Song ID:', song.id);
    this.audio.src = streamUrl;
    this.audio.load();
    this.audio.play().catch(err => {
      console.error('Playback error:', {
        error: err,
        url: streamUrl,
        audioError: this.audio?.error?.message,
        songId: song.id
      });
      this._state.set('stopped');
    });
    
    this.savePlayerState();
  }

  togglePlay(): void {
    if (!this.audio) return;
    if (this.audio.paused) {
      this.audio.play();
    } else {
      this.audio.pause();
    }
  }

  next(): void {
    const queue = this._queue();
    if (!queue.length) return;
    let nextIndex = this._isShuffled()
      ? Math.floor(Math.random() * queue.length)
      : this._queueIndex() + 1;
    if (nextIndex >= queue.length) {
      if (this._isRepeating()) nextIndex = 0;
      else { this._state.set('stopped'); return; }
    }
    this._queueIndex.set(nextIndex);
    this.playSong(queue[nextIndex]);
  }

  previous(): void {
    const queue = this._queue();
    if (!queue.length) return;
    const prevIndex = Math.max(0, this._queueIndex() - 1);
    this._queueIndex.set(prevIndex);
    this.playSong(queue[prevIndex]);
  }

  seek(seconds: number): void {
    if (this.audio) this.audio.currentTime = seconds;
  }

  setVolume(value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    this._volume.set(clamped);
    if (this.audio) this.audio.volume = clamped;
  }

  toggleShuffle(): void { this._isShuffled.update(v => !v); }
  toggleRepeat(): void { this._isRepeating.update(v => !v); }

  addToQueue(song: Song): void {
    this._queue.update(q => [...q, song]);
    this.songsById.set(song.id, song);
    this.savePlayerState();
  }

  isCurrentSongLiked(): boolean {
    const song = this._currentSong();
    return song ? this.library.isLiked(song.id) : false;
  }

  toggleLikeCurrentSong(): void {
    const song = this._currentSong();
    if (!song) return;

    if (this.library.isLiked(song.id)) {
      this.library.unlikeSong(song.id);
    } else {
      this.library.likeSong(song);
    }
  }
}
