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
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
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
