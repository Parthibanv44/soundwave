import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { Artist, Album, Song } from '../../core/models/models';

@Component({
  selector: 'sw-artist-detail',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './artist-detail.component.html',
  styleUrl: './artist-detail.component.scss'
})
export class ArtistDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  player = inject(PlayerService);

  artist: Artist | null = null;
  albums: Album[] = [];
  songs: Song[] = [];
  following = false;
  loading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getArtistById(+id).subscribe({ next: a => { this.artist = a; this.loading = false; } });
    this.api.getArtistAlbums(+id).subscribe({ next: a => this.albums = a });
    // Load all songs and filter by artist for track listing
    this.api.getSongs(0, 50).subscribe({
      next: page => this.songs = (page.content || []).filter(s => s.artist?.id === +id!)
    });
  }

  followToggle(): void {
    if (!this.artist) return;
    const obs = this.following
      ? this.api.unfollowArtist(this.artist.id)
      : this.api.followArtist(this.artist.id);
    obs.subscribe({ next: () => { this.following = !this.following; } });
  }

  playSong(song: Song): void {
    this.player.playSong(song, this.songs);
  }

  formatDuration(secs: number): string {
    if (!secs) return '0:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
