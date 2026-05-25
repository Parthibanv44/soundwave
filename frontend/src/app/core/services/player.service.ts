import { Injectable, signal, computed } from '@angular/core';
import { Song } from '../models/models';
import { environment } from '../../../environments/environment';

export type PlayerState = 'playing' | 'paused' | 'stopped' | 'loading';

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private audio = new Audio();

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

  constructor() {
    this.initAudioListeners();
    this.audio.volume = this._volume();
  }

  private initAudioListeners(): void {
    this.audio.addEventListener('timeupdate', () => {
      this._progress.set(this.audio.currentTime);
    });
    this.audio.addEventListener('durationchange', () => {
      this._duration.set(this.audio.duration || 0);
    });
    this.audio.addEventListener('playing', () => this._state.set('playing'));
    this.audio.addEventListener('pause', () => this._state.set('paused'));
    this.audio.addEventListener('ended', () => this.next());
    this.audio.addEventListener('waiting', () => this._state.set('loading'));
    this.audio.addEventListener('error', (event) => {
      console.error('Audio error event:', {
        code: this.audio.error?.code,
        message: this.audio.error?.message,
        url: this.audio.src,
        networkState: this.audio.networkState,
        readyState: this.audio.readyState
      });
      this._state.set('stopped');
    });
  }

  playSong(song: Song, queue?: Song[]): void {
    if (queue) {
      this._queue.set(queue);
      this._queueIndex.set(queue.findIndex(s => s.id === song.id));
    }
    this._currentSong.set(song);
    this._state.set('loading');
    const streamUrl = `${environment.apiUrl}/songs/${song.id}/stream`;
    console.log('Loading audio from:', streamUrl);
    this.audio.src = streamUrl;
    this.audio.load();
    this.audio.play().catch(err => {
      console.error('Playback error:', {
        error: err,
        url: streamUrl,
        audioError: this.audio.error?.message
      });
      this._state.set('stopped');
    });
  }

  togglePlay(): void {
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
    this.audio.currentTime = seconds;
  }

  setVolume(value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    this._volume.set(clamped);
    this.audio.volume = clamped;
  }

  toggleShuffle(): void { this._isShuffled.update(v => !v); }
  toggleRepeat(): void { this._isRepeating.update(v => !v); }

  addToQueue(song: Song): void {
    this._queue.update(q => [...q, song]);
  }
}
