import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { Album, Song } from '../../core/models/models';

@Component({
  selector: 'sw-album-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="album-page" *ngIf="album">
      <div class="album-header">
        <img [src]="album.coverUrl || 'assets/default-cover.png'" class="album-cover" [alt]="album.title" />
        <div class="album-meta">
          <span class="album-type">{{ album.albumType }}</span>
          <h1>{{ album.title }}</h1>
          <p class="d-flex align-center gap-1">
            <a [routerLink]="['/artist', album.artist?.id]" class="accent fw-bold">{{ album.artist?.name }}</a>
            <span class="text-muted">·</span>
            <span class="text-muted">{{ album.releaseDate | date:'yyyy' }}</span>
            <span class="text-muted">·</span>
            <span class="text-muted">{{ album.trackCount || songs.length }} songs</span>
          </p>
        </div>
      </div>
      <div class="album-actions">
        <button class="btn-play" (click)="playAll()">▶</button>
      </div>

      <div class="track-list" *ngIf="songs.length > 0">
        <div class="track-row" *ngFor="let song of songs; let i = index"
             (click)="playSong(song)"
             [class.playing]="player.currentSong()?.id === song.id && player.isPlaying()">
          <div class="track-num">
            <span *ngIf="!(player.currentSong()?.id === song.id && player.isPlaying())">{{ i + 1 }}</span>
            <span *ngIf="player.currentSong()?.id === song.id && player.isPlaying()" class="accent">♪</span>
          </div>
          <div class="track-info">
            <div>
              <div class="track-title">{{ song.title }}</div>
              <div class="track-artist">{{ song.artist?.name }}</div>
            </div>
          </div>
          <div class="track-duration">{{ formatDuration(song.durationSecs) }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .album-header { display: flex; gap: 2rem; align-items: flex-end; padding: 2rem; background: linear-gradient(to bottom, #3d2b5e, transparent); border-radius: var(--radius-lg) var(--radius-lg) 0 0; margin-bottom: 1rem; }
    .album-cover { width: 200px; height: 200px; border-radius: var(--radius-md); object-fit: cover; box-shadow: var(--shadow-lg); flex-shrink: 0; }
    .album-meta { h1 { font-size: 3rem; font-weight: 900; margin: 0.5rem 0; } }
    .album-type { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-secondary); }
    .album-actions { padding: 1rem 0; }
  `]
})
export class AlbumDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  player = inject(PlayerService);

  album: Album | null = null;
  songs: Song[] = [];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getAlbumById(+id).subscribe({ next: a => this.album = a });
    this.api.getSongs(0, 50).subscribe({ next: p => {
        this.songs = p.content.filter(s => s.album?.id === +id!);
    }});
  }

  playAll(): void { if (this.songs.length) this.player.playSong(this.songs[0], this.songs); }
  playSong(song: Song): void { this.player.playSong(song, this.songs); }
  formatDuration(secs: number): string { return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`; }
}
