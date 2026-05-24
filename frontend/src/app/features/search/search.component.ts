import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { SearchResponse, Song } from '../../core/models/models';

@Component({
  selector: 'sw-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="search-page">
      <div class="search-header">
        <h1>Search</h1>
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input class="search-input" type="text" placeholder="Songs, artists, albums..."
                 [(ngModel)]="query" (ngModelChange)="onQueryChange($event)" />
          <button *ngIf="query" class="clear-btn" (click)="clearSearch()">✕</button>
        </div>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p class="text-muted mt-2">Searching...</p>
      </div>

      <!-- Results -->
      <div *ngIf="!loading && results && query" class="search-results">
        <!-- Songs -->
        <section *ngIf="results.songs.length > 0" class="section">
          <div class="section-header"><h2>🎵 Songs</h2></div>
          <div class="track-list">
            <div class="track-row" *ngFor="let song of results.songs; let i = index"
                 (click)="playSong(song)">
              <div class="track-num">{{ i + 1 }}</div>
              <div class="track-info">
                <img [src]="song.coverUrl || 'assets/default-cover.png'" class="track-cover" [alt]="song.title" />
                <div>
                  <div class="track-title">{{ song.title }}</div>
                  <div class="track-artist">{{ song.artist?.name }}</div>
                </div>
              </div>
              <div class="track-duration">{{ formatDuration(song.durationSecs) }}</div>
            </div>
          </div>
        </section>

        <!-- Artists -->
        <section *ngIf="results.artists.length > 0" class="section">
          <div class="section-header"><h2>🎤 Artists</h2></div>
          <div class="grid-cards">
            <div class="card artist-card" *ngFor="let artist of results.artists" [routerLink]="['/artist', artist.id]">
              <div class="artist-cover">
                <img [src]="artist.imageUrl || 'assets/default-artist.png'" [alt]="artist.name" />
              </div>
              <div class="card-title text-center">{{ artist.name }}</div>
            </div>
          </div>
        </section>

        <!-- Albums -->
        <section *ngIf="results.albums.length > 0" class="section">
          <div class="section-header"><h2>💿 Albums</h2></div>
          <div class="grid-cards">
            <div class="card" *ngFor="let album of results.albums" [routerLink]="['/album', album.id]">
              <div class="card-cover">
                <img [src]="album.coverUrl || 'assets/default-cover.png'" [alt]="album.title" />
              </div>
              <div class="card-title">{{ album.title }}</div>
              <div class="card-subtitle">{{ album.artist?.name }}</div>
            </div>
          </div>
        </section>

        <div *ngIf="results.totalResults === 0" class="no-results">
          <p>No results for "{{ query }}"</p>
          <p class="text-sm text-muted">Try different keywords or check your spelling.</p>
        </div>
      </div>

      <!-- Browse categories (when no search) -->
      <div *ngIf="!query && !loading" class="browse-section">
        <h2>Browse categories</h2>
        <div class="genre-grid">
          <div class="genre-card" *ngFor="let genre of genres" [style.background]="genre.bg" (click)="searchGenre(genre.name)">
            {{ genre.emoji }} {{ genre.name }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-page { padding-bottom: 2rem; }
    .search-header { margin-bottom: 2rem; h1 { margin-bottom: 1rem; font-size: 2rem; font-weight: 800; } }
    .search-box { position: relative; display: flex; align-items: center; }
    .search-icon { position: absolute; left: 1rem; font-size: 1rem; }
    .search-input { width: 100%; padding: 0.875rem 1rem 0.875rem 2.75rem; background: white; border: none; border-radius: var(--radius-full); color: #000; font-family: inherit; font-size: 1rem; outline: none; }
    .clear-btn { position: absolute; right: 1rem; background: none; border: none; cursor: pointer; color: #666; font-size: 1rem; }
    .loading-state { display: flex; flex-direction: column; align-items: center; padding: 3rem; }
    .no-results { text-align: center; padding: 3rem; color: var(--text-secondary); p { margin-bottom: 0.5rem; font-size: 1.5rem; font-weight: 700; color: var(--text-primary); } }
    .artist-cover { width: 100%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; margin-bottom: 0.75rem; background: var(--surface); img { width: 100%; height: 100%; object-fit: cover; } }
    .genre-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 1rem; margin-top: 1.5rem; }
    .genre-card { border-radius: var(--radius-md); padding: 2.5rem 1rem; font-size: 1.25rem; font-weight: 800; color: white; cursor: pointer; transition: transform 0.2s; &:hover { transform: scale(1.03); } }
    .section { margin-bottom: 3rem; }
    .browse-section { h2 { font-size: 1.5rem; font-weight: 800; } }
  `]
})
export class SearchComponent implements OnInit {
  private api = inject(ApiService);
  private player = inject(PlayerService);

  query = '';
  results: SearchResponse | null = null;
  loading = false;
  private searchSubject = new Subject<string>();

  genres = [
    { name: 'Pop', emoji: '🎤', bg: '#e91e8c' },
    { name: 'Rock', emoji: '🎸', bg: '#e8360c' },
    { name: 'Hip-Hop', emoji: '🎧', bg: '#ba5d07' },
    { name: 'R&B', emoji: '🎷', bg: '#1e3264' },
    { name: 'Indie', emoji: '🌀', bg: '#477d95' },
    { name: 'Electronic', emoji: '🎛️', bg: '#0d73ec' },
    { name: 'Jazz', emoji: '🎺', bg: '#e8d44d' },
    { name: 'Classical', emoji: '🎻', bg: '#8d67ab' },
  ];

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(q => q.length >= 2 ? (this.loading = true, this.api.search(q)) : of(null))
    ).subscribe({
      next: r => { this.results = r; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onQueryChange(q: string): void { this.searchSubject.next(q); }

  clearSearch(): void {
    this.query = '';
    this.results = null;
  }

  searchGenre(genre: string): void { this.query = genre; this.searchSubject.next(genre); }

  playSong(song: Song): void { this.player.playSong(song, this.results?.songs || []); }

  formatDuration(secs: number): string {
    const m = Math.floor(secs / 60), s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
}
