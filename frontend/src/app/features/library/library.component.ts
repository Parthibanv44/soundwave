import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { LibraryService } from '../../core/services/library.service';
import { Song, Playlist } from '../../core/models/models';
import { CreatePlaylistModalComponent } from './create-playlist.component';

@Component({
  selector: 'sw-library',
  standalone: true,
  imports: [CommonModule, RouterLink, CreatePlaylistModalComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.scss'
})
export class LibraryComponent implements OnInit {
  private api = inject(ApiService);
  private player = inject(PlayerService);
  private library = inject(LibraryService);

  playlists = this.library.playlists;
  likedSongs = this.library.likedSongs;
  history = this.library.history;
  isLoadingPlaylists = this.library.isLoadingPlaylists;
  isLoadingLikes = this.library.isLoadingLikes;
  isLoadingHistory = this.library.isLoadingHistory;
  
  activeTab = 'playlists';
  showCreateModal = signal(false);

  ngOnInit(): void {
    this.library.loadPlaylists();
  }

  loadLiked(): void { 
    this.library.loadLikedSongs();
  }

  loadHistory(): void { 
    this.library.loadHistory();
  }

  openCreatePlaylistModal(): void {
    this.showCreateModal.set(true);
  }

  onPlaylistCreated(name?: string, desc?: string): void {
    this.showCreateModal.set(false);
    if (name?.trim()) {
      this.library.createPlaylist(name, desc);
    }
  }

  playSong(song: Song): void { 
    this.player.playSong(song, this.likedSongs());
  }

  formatDuration(secs: number): string {
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  }
}
