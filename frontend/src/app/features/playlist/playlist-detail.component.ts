import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { Playlist, Song } from '../../core/models/models';

@Component({
  selector: 'sw-playlist-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="playlist-page" *ngIf="playlist">
      <!-- Header -->
      <div class="playlist-header" [style.--header-color]="'#2d4a3e'">
        <img [src]="playlist.coverUrl || 'assets/default-cover.png'" class="playlist-cover" [alt]="playlist.name" />
        <div class="playlist-meta">
          <span class="playlist-type">PLAYLIST</span>
          <h1>{{ playlist.name }}</h1>
          <p *ngIf="playlist.description" class="text-muted">{{ playlist.description }}</p>
          <p class="text-sm text-muted">{{ playlist.trackCount }} songs</p>
        </div>
      </div>
      <!-- Actions -->
      <div class="playlist-actions">
        <button class="btn-play" (click)="playAll()">▶</button>
        <span class="text-muted text-sm">{{ playlist.owner?.username }}</span>
      </div>
      <!-- Track list -->
      <div class="track-list" *ngIf="playlist.songs?.length">
        <div class="track-row" *ngFor="let song of playlist.songs; let i = index"
             (click)="playSong(song)"
             [class.playing]="player.currentSong()?.id === song.id && player.isPlaying()">
          <div class="track-num">
            <span *ngIf="!(player.currentSong()?.id === song.id && player.isPlaying())">{{ i + 1 }}</span>
            <span *ngIf="player.currentSong()?.id === song.id && player.isPlaying()" class="accent">♪</span>
          </div>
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
      <div *ngIf="!playlist.songs?.length" class="empty-state text-center p-4">
        <p class="text-muted">This playlist is empty. Add some songs!</p>
      </div>
    </div>
    <div *ngIf="!playlist && loading" class="loading-state text-center p-4">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .playlist-header { display: flex; gap: 2rem; align-items: flex-end; padding: 2rem; background: linear-gradient(to bottom, #2d4a3e, transparent); border-radius: var(--radius-lg) var(--radius-lg) 0 0; margin-bottom: 1rem; }
    .playlist-cover { width: 200px; height: 200px; border-radius: var(--radius-md); object-fit: cover; box-shadow: var(--shadow-lg); flex-shrink: 0; }
    .playlist-meta { h1 { font-size: 3rem; font-weight: 900; margin: 0.5rem 0; } }
    .playlist-type { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-secondary); }
    .playlist-actions { display: flex; align-items: center; gap: 1.5rem; padding: 1.5rem 0; }
    .loading-state { display: flex; justify-content: center; padding: 4rem; }
    .empty-state { padding: 4rem 2rem; }
    .p-4 { padding: 1rem; }
  `]
})
export class PlaylistDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  player = inject(PlayerService);

  playlist: Playlist | null = null;
  loading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.api.getPlaylistById(+id).subscribe({ next: p => { this.playlist = p; this.loading = false; } });
  }

  playAll(): void {
    if (this.playlist?.songs?.length) {
      this.player.playSong(this.playlist.songs[0], this.playlist.songs);
    }
  }

  playSong(song: Song): void { this.player.playSong(song, this.playlist?.songs || []); }

  formatDuration(secs: number): string {
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  }
}
