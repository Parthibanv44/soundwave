import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { PlayerBarComponent } from './features/player/player-bar.component';

@Component({
  selector: 'sw-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, PlayerBarComponent],
  template: `
    <div class="app-shell" [class.authenticated]="auth.isAuthenticated()">
      <!-- Sidebar (only shown when authenticated) -->
      <nav class="sidebar" *ngIf="auth.isAuthenticated()">
        <div class="sidebar-logo">
          <span class="logo-icon">🎵</span>
          <span class="logo-text">SoundWave</span>
        </div>
        <div class="sidebar-nav">
          <a routerLink="/home" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🏠</span> Home
          </a>
          <a routerLink="/search" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🔍</span> Search
          </a>
          <a routerLink="/library" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📚</span> Your Library
          </a>
        </div>
        <div class="sidebar-actions">
          <button class="btn-create" routerLink="/library">
            <span>+</span> Create Playlist
          </button>
          <button class="btn-liked" routerLink="/library">
            💜 Liked Songs
          </button>
        </div>
        <div class="sidebar-user" *ngIf="auth.currentUser()">
          <img [src]="auth.currentUser()!.avatarUrl || defaultAvatar" alt="avatar" class="user-avatar" />
          <span class="user-name">{{ auth.currentUser()!.username }}</span>
          <button (click)="auth.logout()" class="btn-logout" title="Logout">⎋</button>
        </div>
      </nav>

      <!-- Main content -->
      <main class="main-content">
        <router-outlet />
      </main>

      <!-- Persistent Player Bar (only when authenticated) -->
      <sw-player-bar *ngIf="auth.isAuthenticated()" />
    </div>
  `,
  styles: [`
    .app-shell { display: flex; flex-direction: column; min-height: 100vh; background: var(--bg-primary); }
    .app-shell.authenticated { display: grid; grid-template-columns: 240px 1fr; grid-template-rows: 1fr auto; min-height: 100vh; }
    .sidebar { grid-row: 1 / 2; grid-column: 1; background: var(--bg-sidebar); display: flex; flex-direction: column; padding: 1.5rem 0; overflow-y: auto; }
    .sidebar-logo { display: flex; align-items: center; gap: 0.75rem; padding: 0 1.5rem 2rem; }
    .logo-icon { font-size: 2rem; }
    .logo-text { font-size: 1.5rem; font-weight: 800; color: var(--text-primary); }
    .sidebar-nav { display: flex; flex-direction: column; gap: 0.25rem; padding: 0 0.75rem; }
    .nav-item { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1rem; border-radius: 8px; color: var(--text-secondary); text-decoration: none; font-weight: 500; transition: all 0.2s; cursor: pointer; }
    .nav-item:hover, .nav-item.active { background: var(--surface); color: var(--text-primary); }
    .nav-icon { font-size: 1.2rem; }
    .sidebar-actions { padding: 1.5rem 1.5rem 1rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .btn-create { background: transparent; border: 1px solid var(--border); color: var(--text-secondary); border-radius: 20px; padding: 0.5rem 1rem; cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }
    .btn-create:hover { color: var(--text-primary); border-color: var(--text-primary); }
    .btn-liked { background: linear-gradient(135deg, #450af5, #c4efd9); border: none; color: white; border-radius: 8px; padding: 0.75rem 1rem; cursor: pointer; font-weight: 600; text-align: left; margin: 0.5rem 0; transition: all 0.2s; }
    .btn-liked:hover { opacity: 0.85; }
    .sidebar-user { margin-top: auto; padding: 1rem 1.5rem; display: flex; align-items: center; gap: 0.75rem; border-top: 1px solid var(--border); }
    .user-avatar { width: 36px; height: 36px; border-radius: 50%; border: 2px solid var(--accent); }
    .user-name { flex: 1; font-weight: 600; font-size: 0.9rem; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .btn-logout { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; font-size: 1.2rem; padding: 0.25rem; }
    .btn-logout:hover { color: var(--text-primary); }
    .main-content { grid-column: 2; grid-row: 1; overflow-y: auto; padding: 2rem; min-height: 0; }
    sw-player-bar { grid-column: 1 / -1; grid-row: 2; }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
  defaultAvatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=soundwave';
}
