import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'sw-create-playlist-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Create New Playlist</h2>
          <button class="btn-close" (click)="closeModal()">✕</button>
        </div>
        
        <div class="modal-body">
          <label for="playlist-name">Playlist Name</label>
          <input
            id="playlist-name"
            type="text"
            [(ngModel)]="playlistName"
            (keyup.enter)="create()"
            placeholder="My awesome playlist"
            class="input-field"
            autofocus
          />
          
          <label for="playlist-desc">Description (Optional)</label>
          <textarea
            id="playlist-desc"
            [(ngModel)]="playlistDesc"
            placeholder="Add a description..."
            class="input-field"
            rows="3"
          ></textarea>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
          <button 
            class="btn btn-primary" 
            (click)="create()"
            [disabled]="!playlistName.trim() || isLoading"
          >
            {{ isLoading ? 'Creating...' : 'Create' }}
          </button>
        </div>

        <div class="error-message" *ngIf="errorMessage">
          {{ errorMessage }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: var(--bg-elevated);
      border-radius: var(--radius-lg);
      padding: 2rem;
      max-width: 450px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      border: 1px solid var(--border);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .modal-header h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0;
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-secondary);
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        color: var(--text-primary);
      }
    }

    .modal-body {
      margin-bottom: 2rem;
    }

    .modal-body label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-secondary);
    }

    .input-field {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      background: var(--surface);
      color: var(--text-primary);
      font-size: 1rem;
      margin-bottom: 1rem;
      font-family: inherit;
      transition: border-color 0.2s;

      &:focus {
        outline: none;
        border-color: var(--accent);
        background: var(--surface-hover);
      }

      &::placeholder {
        color: var(--text-muted);
      }
    }

    .modal-footer {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: var(--radius-md);
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .btn-primary {
      background: var(--accent);
      color: white;

      &:hover:not(:disabled) {
        opacity: 0.9;
        transform: translateY(-2px);
      }
    }

    .btn-secondary {
      background: var(--surface-hover);
      color: var(--text-primary);
      border: 1px solid var(--border);

      &:hover:not(:disabled) {
        background: var(--surface);
      }
    }

    .error-message {
      color: #ff6b6b;
      font-size: 0.875rem;
      margin-top: 1rem;
      padding: 0.75rem;
      background: rgba(255, 107, 107, 0.1);
      border-radius: var(--radius-md);
      border-left: 3px solid #ff6b6b;
    }
  `]
})
export class CreatePlaylistModalComponent {
  playlistName = '';
  playlistDesc = '';
  isLoading = false;
  errorMessage = '';

  @Output() playlistCreated = new EventEmitter<{name: string, description: string}>();
  @Output() closed = new EventEmitter<void>();

  create(): void {
    if (!this.playlistName.trim()) {
      this.errorMessage = 'Playlist name is required';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Emit event and close
    setTimeout(() => {
      this.playlistCreated.emit({
        name: this.playlistName,
        description: this.playlistDesc
      });
      this.closeModal();
    }, 500);
  }

  closeModal(): void {
    this.closed.emit();
  }
}
