import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'sw-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-icon">🎵</div>
          <h1>SoundWave</h1>
          <p>Create your free account</p>
        </div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group mt-2">
            <label for="username">Display Name</label>
            <input id="username" type="text" class="form-control w-full" [(ngModel)]="username"
                   name="username" required placeholder="Your display name" />
          </div>
          <div class="form-group mt-2">
            <label for="email">Email Address</label>
            <input id="email" type="email" class="form-control w-full" [(ngModel)]="email"
                   name="email" required placeholder="your@email.com" />
          </div>
          <div class="form-group mt-2">
            <label for="password">Password</label>
            <input id="password" type="password" class="form-control w-full" [(ngModel)]="password"
                   name="password" required minlength="6" placeholder="At least 6 characters" />
          </div>

          <div *ngIf="errorMessage" class="error-banner mt-2">{{ errorMessage }}</div>

          <button type="submit" class="btn-primary w-full mt-3" [disabled]="loading">
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <div class="auth-footer mt-3 text-center text-sm text-muted">
          Already have an account?
          <a routerLink="/login" class="accent fw-bold"> Sign in</a>
        </div>
      </div>
    </div>
  `,
  styles: [`.error-banner { background: rgba(226, 33, 52, 0.15); border: 1px solid #e22134; color: #ff6b6b; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.875rem; }`]
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  username = '';
  email = '';
  password = '';
  loading = false;
  errorMessage = '';

  onSubmit(): void {
    if (!this.email || !this.password || !this.username) return;
    this.loading = true;
    this.errorMessage = '';
    this.authService.register(this.email, this.username, this.password).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err.status === 409 ? 'Email already registered.' : 'Registration failed. Try again.';
        this.loading = false;
      }
    });
  }
}
