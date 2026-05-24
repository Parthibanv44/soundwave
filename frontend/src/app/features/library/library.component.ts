import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { Song, Playlist } from '../../core/models/models';

@Component({
  selector: 'sw-library',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="library-page">
      <div class="library-header">
        <h1>📚 Your Library</h1>
        <button class="btn-secondary" (click)="createPlaylist()">+ New Playlist</button>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button class="tab" [class.active]="activeTab === 'playlists'" (click)="activeTab = 'playlists'">Playlists</button>
        <button class="tab" [class.active]="activeTab === 'liked'" (click)="activeTab = 'liked'; loadLiked()">Liked Songs</button>
        <button class="tab" [class.active]="activeTab === 'history'" (click)="activeTab = 'history'; loadHistory()">Recently Played</button>
      </div>

      <!-- Playlists -->
      <div *ngIf="activeTab === 'playlists'">
        <div class="grid-cards" *ngIf="playlists.length > 0">
          <div class="card" *ngFor="let p of playlists" [routerLink]="['/playlist', p.id]">
            <div class="card-cover">
              <img [src]="p.coverUrl || 'https://misc.scdn.co/liked-songs/liked-songs-300.png'" [alt]="p.name" />
            </div>
            <div class="card-title">{{ p.name }}</div>
            <div class="card-subtitle">{{ p.trackCount }} songs · {{ p.isPublic ? 'Public' : 'Private' }}</div>
          </div>
        </div>
        <div *ngIf="playlists.length === 0" class="empty-state">
          <p>🎵</p>
          <p class="fw-bold">Create your first playlist</p>
          <p class="text-sm text-muted">Click "New Playlist" to get started</p>
        </div>
      </div>

      <!-- Liked Songs -->
      <div *ngIf="activeTab === 'liked'">
        <div class="track-list" *ngIf="likedSongs.length > 0">
          <div class="track-row" *ngFor="let song of likedSongs; let i = index" (click)="playSong(song)">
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
        <div *ngIf="likedSongs.length === 0" class="empty-state">
          <p>💜 Save songs by clicking the heart icon</p>
        </div>
      </div>

      <!-- History -->
      <div *ngIf="activeTab === 'history'">
        <div class="track-list" *ngIf="history.length > 0">
          <div class="track-row" *ngFor="let song of history; let i = index" (click)="playSong(song)">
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
        <div *ngIf="history.length === 0" class="empty-state">
          <p>🎵 Start listening to build your history</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .library-page { padding-bottom: 2rem; }
    .library-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; h1 { font-size: 2rem; font-weight: 800; } }
    .tabs { display: flex; gap: 0.5rem; margin-bottom: 2rem; }
    .tab { padding: 0.5rem 1rem; border-radius: var(--radius-full); border: none; background: var(--surface); color: var(--text-secondary); font-family: inherit; font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: all 0.2s; &.active, &:hover { background: var(--surface-hover); color: var(--text-primary); } &.active { background: white; color: #000; } }
    .empty-state { text-align: center; padding: 4rem 2rem; color: var(--text-secondary); p { font-size: 1.25rem; &:first-child { font-size: 3rem; margin-bottom: 1rem; } } }
  `]
})
export class LibraryComponent implements OnInit {
  private api = inject(ApiService);
  private player = inject(PlayerService);

  playlists: Playlist[] = [];
  likedSongs: Song[] = [];
  history: Song[] = [];
  activeTab = 'playlists';

  ngOnInit(): void {
    this.api.getMyPlaylists().subscribe({ next: p => this.playlists = p });
  }

  loadLiked(): void { this.api.getLikedSongs().subscribe({ next: s => this.likedSongs = s }); }
  loadHistory(): void { this.api.getHistory().subscribe({ next: h => this.history = h }); }

  createPlaylist(): void {
    const name = prompt('Playlist name:');
    if (!name?.trim()) return;
    this.api.createPlaylist(name).subscribe({ next: p => this.playlists = [p, ...this.playlists] });
  }

  playSong(song: Song): void { this.player.playSong(song); }

  formatDuration(secs: number): string {
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  }
}
