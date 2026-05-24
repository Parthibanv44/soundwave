import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { AuthService } from '../../core/services/auth.service';
import { Song, Artist, Album } from '../../core/models/models';

@Component({
  selector: 'sw-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-page">
      <!-- Greeting -->
      <div class="greeting">
        <h1>{{ greeting }}, {{ auth.currentUser()?.username }}!</h1>
      </div>

      <!-- Top Charts -->
      <section class="section">
        <div class="section-header">
          <h2>🔥 Top Charts</h2>
        </div>
        <div class="quick-play-grid" *ngIf="topSongs.length > 0">
          <div class="quick-play-card" *ngFor="let song of topSongs.slice(0, 6)"
               (click)="playSong(song)">
            <img [src]="song.coverUrl || 'assets/default-cover.png'" alt="{{ song.title }}" class="qp-cover" />
            <div class="qp-info">
              <span class="qp-title">{{ song.title }}</span>
              <span class="qp-artist">{{ song.artist?.name }}</span>
            </div>
            <button class="btn-play-sm" (click)="playSong(song); $event.stopPropagation()">▶</button>
          </div>
        </div>
      </section>

      <!-- New Releases -->
      <section class="section">
        <div class="section-header">
          <h2>🎵 Popular Songs</h2>
          <a routerLink="/search">See all</a>
        </div>
        <div class="grid-cards" *ngIf="songs.length > 0">
          <div class="card" *ngFor="let song of songs.slice(0, 8)" (click)="playSong(song)">
            <div class="card-cover">
              <img [src]="song.coverUrl || 'assets/default-cover.png'" [alt]="song.title" />
              <button class="play-overlay btn-play-sm">▶</button>
            </div>
            <div class="card-title">{{ song.title }}</div>
            <div class="card-subtitle">{{ song.artist?.name }}</div>
          </div>
        </div>
        <div *ngIf="songs.length === 0 && !loading" class="empty-state">
          <span>No songs available yet.</span>
        </div>
        <div *ngIf="loading" class="grid-cards">
          <div class="card skeleton" *ngFor="let i of [1,2,3,4,5,6]" style="height:220px"></div>
        </div>
      </section>

      <!-- Artists -->
      <section class="section">
        <div class="section-header">
          <h2>🎤 Featured Artists</h2>
        </div>
        <div class="grid-cards" *ngIf="artists.length > 0">
          <div class="card artist-card" *ngFor="let artist of artists.slice(0, 6)"
               [routerLink]="['/artist', artist.id]">
            <div class="artist-cover">
              <img [src]="artist.imageUrl || 'assets/default-artist.png'" [alt]="artist.name" />
            </div>
            <div class="card-title text-center">{{ artist.name }}</div>
            <div class="card-subtitle text-center d-flex align-center justify-center gap-1">
              Artist <span *ngIf="artist.verified" class="badge badge-green">✓</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-page { padding-bottom: 2rem; }
    .greeting { margin-bottom: 2rem; h1 { font-size: 2rem; font-weight: 800; } }
    .section { margin-bottom: 3rem; }

    /* Quick play grid (featured tracks bar) */
    .quick-play-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
    @media (max-width: 900px) { .quick-play-grid { grid-template-columns: repeat(2, 1fr); } }
    .quick-play-card { display: flex; align-items: center; gap: 0.75rem; background: var(--surface); border-radius: 8px; overflow: hidden; cursor: pointer; transition: background 0.2s; position: relative; &:hover { background: var(--surface-hover); } &:hover .btn-play-sm { opacity: 1; } }
    .qp-cover { width: 56px; height: 56px; object-fit: cover; flex-shrink: 0; }
    .qp-info { flex: 1; min-width: 0; padding: 0 0.5rem; }
    .qp-title { display: block; font-weight: 600; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .qp-artist { display: block; font-size: 0.8rem; color: var(--text-secondary); }
    .btn-play-sm { width: 40px; height: 40px; border-radius: 50%; background: var(--accent); border: none; cursor: pointer; color: #000; font-size: 1rem; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; margin-right: 0.75rem; flex-shrink: 0; }
    .play-overlay { position: absolute; bottom: 0.75rem; right: 0.75rem; opacity: 0; transition: opacity 0.2s; }
    .card:hover .play-overlay { opacity: 1; }
    .artist-card { text-align: center; }
    .artist-cover { width: 100%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; margin-bottom: 0.75rem; background: var(--surface); img { width: 100%; height: 100%; object-fit: cover; } }
    .empty-state { text-align: center; color: var(--text-muted); padding: 3rem; }
    .justify-center { justify-content: center; }
  `]
})
export class HomeComponent implements OnInit {
  private api = inject(ApiService);
  private player = inject(PlayerService);
  auth = inject(AuthService);

  topSongs: Song[] = [];
  songs: Song[] = [];
  artists: Artist[] = [];
  loading = true;

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }

  ngOnInit(): void {
    this.api.getTopSongs(6).subscribe({ next: s => { this.topSongs = s; } });
    this.api.getSongs(0, 8).subscribe({ next: r => { this.songs = r.content; this.loading = false; } });
    this.api.getArtists(0, 6).subscribe({ next: r => { this.artists = r.content; } });
  }

  playSong(song: Song): void {
    this.player.playSong(song, this.songs);
  }
}
