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
  templateUrl: './library.component.html',
  styleUrl: './library.component.scss'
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
