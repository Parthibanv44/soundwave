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
  templateUrl: './playlist-detail.component.html',
  styleUrl: './playlist-detail.component.scss'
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
