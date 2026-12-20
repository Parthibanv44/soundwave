import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { PlayerService } from '../../core/services/player.service';
import { AuthService } from '../../core/services/auth.service';
import { UserProfile, SoundCapsule, Song, Artist } from '../../core/models/models';

@Component({
  selector: 'sw-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  private userService = inject(UserService);
  private player = inject(PlayerService);
  auth = inject(AuthService);

  userProfile = this.userService.userProfile;
  soundCapsules = this.userService.soundCapsules;
  isLoading = this.userService.isLoading;
  selectedCapsule = signal<SoundCapsule | null>(null);
  activeTab = signal<'overview' | 'capsule' | 'stats'>('overview');

  ngOnInit(): void {
    this.loadProfileData();
  }

  loadProfileData(): void {
    this.userService.getUserProfile().subscribe({
      next: (profile) => {
        console.log('Profile loaded:', profile);
      },
      error: (err) => console.error('Failed to load profile:', err)
    });

    this.userService.getSoundCapsules().subscribe({
      next: (capsules) => {
        if (capsules.length > 0) {
          this.selectedCapsule.set(capsules[0]);
        }
      }
    });
  }

  selectCapsule(capsule: SoundCapsule): void {
    this.selectedCapsule.set(capsule);
    this.activeTab.set('capsule');
  }

  playSong(song: Song): void {
    const queue = this.userProfile()?.topSongs || [];
    this.player.playSong(song, queue);
  }

  formatNumber(num: number | undefined): string {
    if (!num) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  getAccountAge(): number {
    const profile = this.userProfile();
    if (!profile || !profile.user || !profile.user.createdAt) {
      return 0;
    }
    const createdYear = new Date(profile.user.createdAt).getFullYear();
    const currentYear = new Date().getFullYear();
    return Math.max(0, currentYear - createdYear);
  }

  getFirstLetterOfUsername(username?: string): string {
    if (!username || typeof username !== 'string') {
      return '?';
    }
    return username.charAt(0).toUpperCase();
  }
}
