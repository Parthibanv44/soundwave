import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { Artist, Album, Song } from '../../core/models/models';

@Component({
  selector: 'sw-artist-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="artist-page" *ngIf="artist">
      <!-- Header -->
      <div class="artist-header">
        <div class="artist-hero" [style.background-image]="'url(' + (artist.imageUrl || '') + ')'">
          <div class="artist-hero-overlay">
            <div class="verified-badge" *ngIf="artist.verified">✓ Verified Artist</div>
            <h1>{{ artist.name }}</h1>
            <p *ngIf="artist.bio" class="artist-bio">{{ artist.bio }}</p>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="artist-actions">
        <button class="btn-primary" (click)="followToggle()">
          {{ following ? '✓ Following' : 'Follow' }}
        </button>
      </div>

      <!-- Discography -->
      <section class="section" *ngIf="albums.length > 0">
        <div class="section-header"><h2>Discography</h2></div>
        <div class="grid-cards">
          <div class="card" *ngFor="let album of albums" [routerLink]="['/album', album.id]">
            <div class="card-cover">
              <img [src]="album.coverUrl || 'assets/default-cover.png'" [alt]="album.title" />
            </div>
            <div class="card-title">{{ album.title }}</div>
            <div class="card-subtitle">{{ album.releaseDate | date:'yyyy' }} · {{ album.albumType }}</div>
          </div>
        </div>
      </section>
    </div>
    <div *ngIf="!artist && loading" class="text-center" style="padding:4rem"><div class="spinner"></div></div>
  `,
  styles: [`
    .artist-page { padding-bottom: 2rem; }
    .artist-hero { height: 300px; background-size: cover; background-position: center top; border-radius: var(--radius-lg); overflow: hidden; position: relative; background-color: var(--surface); }
    .artist-hero-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%); display: flex; flex-direction: column; justify-content: flex-end; padding: 2rem; }
    .verified-badge { color: var(--accent); font-size: 0.85rem; font-weight: 700; margin-bottom: 0.5rem; }
    h1 { font-size: 3.5rem; font-weight: 900; text-shadow: 0 2px 20px rgba(0,0,0,0.5); }
    .artist-bio { color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem; max-width: 600px; }
    .artist-actions { display: flex; gap: 1rem; padding: 1.5rem 0; }
    .section { margin-top: 1rem; }
  `]
})
export class ArtistDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  player = inject(PlayerService);

  artist: Artist | null = null;
  albums: Album[] = [];
  following = false;
  loading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getArtistById(+id).subscribe({ next: a => { this.artist = a; this.loading = false; } });
    this.api.getArtistAlbums(+id).subscribe({ next: a => this.albums = a });
  }

  followToggle(): void {
    if (!this.artist) return;
    const obs = this.following
      ? this.api.unfollowArtist(this.artist.id)
      : this.api.followArtist(this.artist.id);
    obs.subscribe({ next: () => { this.following = !this.following; } });
  }
}
