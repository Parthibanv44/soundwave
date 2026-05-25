import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PlayerService } from '../../core/services/player.service';
import { SearchResponse, Song } from '../../core/models/models';

@Component({
  selector: 'sw-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss'
})
export class SearchComponent implements OnInit {
  private api = inject(ApiService);
  private player = inject(PlayerService);

  query = '';
  results: SearchResponse | null = null;
  loading = false;
  private searchSubject = new Subject<string>();

  genres = [
    { name: 'Pop', emoji: '🎤', bg: '#e91e8c' },
    { name: 'Rock', emoji: '🎸', bg: '#e8360c' },
    { name: 'Hip-Hop', emoji: '🎧', bg: '#ba5d07' },
    { name: 'R&B', emoji: '🎷', bg: '#1e3264' },
    { name: 'Indie', emoji: '🌀', bg: '#477d95' },
    { name: 'Electronic', emoji: '🎛️', bg: '#0d73ec' },
    { name: 'Jazz', emoji: '🎺', bg: '#e8d44d' },
    { name: 'Classical', emoji: '🎻', bg: '#8d67ab' },
  ];

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(q => q.length >= 2 ? (this.loading = true, this.api.search(q)) : of(null))
    ).subscribe({
      next: r => { this.results = r; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onQueryChange(q: string): void { this.searchSubject.next(q); }

  clearSearch(): void {
    this.query = '';
    this.results = null;
  }

  searchGenre(genre: string): void { this.query = genre; this.searchSubject.next(genre); }

  playSong(song: Song): void { this.player.playSong(song, this.results?.songs || []); }

  formatDuration(secs: number): string {
    const m = Math.floor(secs / 60), s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
}
