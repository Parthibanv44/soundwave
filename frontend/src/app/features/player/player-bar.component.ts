import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayerService } from '../../core/services/player.service';

@Component({
  selector: 'sw-player-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="player-bar" *ngIf="player.currentSong() as song">
      <!-- Song Info -->
      <div class="player-song">
        <img [src]="song.coverUrl || 'assets/default-cover.png'"
             [alt]="song.title" class="player-cover" />
        <div class="player-song-details">
          <div class="player-title">{{ song.title }}</div>
          <div class="player-artist">{{ song.artist?.name }}</div>
        </div>
        <button class="btn-icon heart-btn">💜</button>
      </div>

      <!-- Controls -->
      <div class="player-controls">
        <div class="control-buttons">
          <button class="btn-icon ctrl" [class.active]="player.isShuffled()"
                  (click)="player.toggleShuffle()" title="Shuffle">⇄</button>
          <button class="btn-icon ctrl" (click)="player.previous()" title="Previous">⏮</button>
          <button class="btn-play" (click)="player.togglePlay()">
            {{ player.isPlaying() ? '⏸' : '▶' }}
          </button>
          <button class="btn-icon ctrl" (click)="player.next()" title="Next">⏭</button>
          <button class="btn-icon ctrl" [class.active]="player.isRepeating()"
                  (click)="player.toggleRepeat()" title="Repeat">↻</button>
        </div>

        <!-- Progress bar -->
        <div class="progress-row">
          <span class="time">{{ formatTime(player.progress()) }}</span>
          <div class="progress-bar" (click)="seek($event)">
            <div class="progress-track">
              <div class="progress-fill" [style.width.%]="player.progressPercent()"></div>
              <div class="progress-thumb" [style.left.%]="player.progressPercent()"></div>
            </div>
          </div>
          <span class="time">{{ formatTime(player.duration()) }}</span>
        </div>
      </div>

      <!-- Volume -->
      <div class="player-volume">
        <span class="vol-icon">{{ player.volume() === 0 ? '🔇' : player.volume() < 0.5 ? '🔉' : '🔊' }}</span>
        <input type="range" class="volume-slider" min="0" max="1" step="0.01"
               [value]="player.volume()"
               (input)="onVolumeChange($event)" />
      </div>
    </div>

    <!-- Empty player bar placeholder -->
    <div class="player-bar player-empty" *ngIf="!player.currentSong()">
      <div class="empty-player-hint">🎵 Select a song to start playing</div>
    </div>
  `,
  styles: [`
    .player-bar {
      display: grid;
      grid-template-columns: 1fr 2fr 1fr;
      align-items: center;
      padding: 0 1.5rem;
      height: var(--player-height, 90px);
      background: var(--bg-elevated);
      border-top: 1px solid var(--border);
      gap: 1rem;
    }
    .player-empty { justify-content: center; }
    .empty-player-hint { color: var(--text-muted); font-size: 0.875rem; }

    /* Song info */
    .player-song { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
    .player-cover { width: 56px; height: 56px; border-radius: 4px; object-fit: cover; flex-shrink: 0; box-shadow: var(--shadow-sm); }
    .player-song-details { min-width: 0; flex: 1; }
    .player-title { font-weight: 700; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .player-artist { font-size: 0.8rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .heart-btn { color: var(--accent); }

    /* Controls */
    .player-controls { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
    .control-buttons { display: flex; align-items: center; gap: 0.25rem; }
    .btn-icon.ctrl { width: 32px; height: 32px; font-size: 1rem; color: var(--text-secondary); &:hover { color: var(--text-primary); } &.active { color: var(--accent); } }

    /* Progress */
    .progress-row { display: flex; align-items: center; gap: 0.75rem; width: 100%; }
    .time { font-size: 0.75rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; width: 38px; text-align: center; }
    .progress-bar { flex: 1; cursor: pointer; padding: 0.5rem 0; }
    .progress-track { height: 4px; background: var(--surface-hover); border-radius: var(--radius-full); position: relative; }
    .progress-fill { height: 100%; background: var(--accent); border-radius: var(--radius-full); transition: width 0.1s; }
    .progress-thumb { width: 12px; height: 12px; border-radius: 50%; background: white; position: absolute; top: 50%; transform: translate(-50%, -50%); box-shadow: 0 2px 4px rgba(0,0,0,0.5); opacity: 0; transition: opacity 0.2s; }
    .progress-bar:hover .progress-thumb { opacity: 1; }

    /* Volume */
    .player-volume { display: flex; align-items: center; justify-content: flex-end; gap: 0.75rem; }
    .vol-icon { font-size: 1rem; }
    .volume-slider { -webkit-appearance: none; width: 100px; height: 4px; border-radius: var(--radius-full); background: var(--surface-hover); outline: none; transition: background 0.2s; cursor: pointer;
      &::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: white; cursor: pointer; } }
  `]
})
export class PlayerBarComponent {
  player = inject(PlayerService);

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
}
