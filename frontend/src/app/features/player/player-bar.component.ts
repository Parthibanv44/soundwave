import { Component, inject, computed, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayerService } from '../../core/services/player.service';
import { LibraryService } from '../../core/services/library.service';

@Component({
  selector: 'sw-player-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './player-bar.component.html',
  styleUrl: './player-bar.component.scss'
})
export class PlayerBarComponent implements AfterViewInit {
  player = inject(PlayerService);
  library = inject(LibraryService);
  @ViewChild('audioElement') audioElement!: ElementRef<HTMLAudioElement>;

  ngAfterViewInit(): void {
    // Pass the audio element reference to the player service
    if (this.audioElement) {
      this.player.setAudioElement(this.audioElement.nativeElement);
    }
  }

  formatTime(secs: number): string {
    if (!secs || isNaN(secs)) return '0:00';
    return `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
  }

  seek(event: MouseEvent): void {
    const bar = event.currentTarget as HTMLElement;
    const rect = bar.getBoundingClientRect();
    const percent = (event.clientX - rect.left) / rect.width;
    this.player.seek(percent * this.player.duration());
  }

  onVolumeChange(event: Event): void {
    const val = parseFloat((event.target as HTMLInputElement).value);
    this.player.setVolume(val);
  }

  toggleLike(): void {
    this.player.toggleLikeCurrentSong();
  }

  isCurrentSongLiked(): boolean {
    return this.player.isCurrentSongLiked();
  }
}
