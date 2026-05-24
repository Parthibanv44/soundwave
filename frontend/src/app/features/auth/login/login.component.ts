import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'sw-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-icon">🎵</div>
          <h1>SoundWave</h1>
          <p>Sign in to continue listening</p>
        </div>

        <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
          <div class="form-group mt-2">
            <label for="email">Email Address</label>
            <input id="email" type="email" class="form-control" [(ngModel)]="email"
                   name="email" required placeholder="your@email.com" />
          </div>
          <div class="form-group mt-2">
            <label for="password">Password</label>
            <input id="password" type="password" class="form-control" [(ngModel)]="password"
                   name="password" required placeholder="Your password" />
          </div>

          <div *ngIf="errorMessage" class="error-banner mt-2">{{ errorMessage }}</div>

          <button type="submit" class="btn-primary w-full mt-3" [disabled]="loading">
            <span *ngIf="loading" class="spinner-sm"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="divider mt-2"><span>or</span></div>

        <div class="auth-footer mt-2 text-center text-sm text-muted">
          Don't have an account?
          <a routerLink="/register" class="accent fw-bold"> Sign up free</a>
        </div>

        <div class="demo-creds mt-2">
          <p class="text-sm text-muted text-center">Demo credentials:</p>
          <div class="cred-row">
            <span class="badge badge-green">Admin</span>
            <span class="text-sm text-muted">admin&#64;soundwave.com / Admin&#64;123</span>
          </div>
          <div class="cred-row">
            <span class="badge badge-gray">User</span>
            <span class="text-sm text-muted">user&#64;soundwave.com / User&#64;123</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .error-banner { background: rgba(226, 33, 52, 0.15); border: 1px solid var(--danger); color: #ff6b6b; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.875rem; }
    .spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(0,0,0,0.3); border-top-color: #000; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .divider { display: flex; align-items: center; gap: 1rem; color: var(--text-muted); font-size: 0.85rem; &::before,&::after { content:''; flex:1; height:1px; background: var(--border-light); } }
    .demo-creds { background: var(--surface); border-radius: 8px; padding: 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .cred-row { display: flex; align-items: center; gap: 0.5rem; }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  email = '';
  password = '';
  loading = false;
  errorMessage = '';

  onSubmit(): void {
    if (!this.email || !this.password) return;
    this.loading = true;
    this.errorMessage = '';
    this.authService.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err.status === 401 ? 'Invalid email or password.' : 'Login failed. Please try again.';
        this.loading = false;
      }
    });
  }
}
