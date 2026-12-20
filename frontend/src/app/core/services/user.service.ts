import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { UserProfile, SoundCapsule, RecentlyPlayedItem } from '../models/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  private _userProfile = signal<UserProfile | null>(null);
  private _soundCapsules = signal<SoundCapsule[]>([]);
  private _isLoading = signal<boolean>(false);

  readonly userProfile = this._userProfile.asReadonly();
  readonly soundCapsules = this._soundCapsules.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  getUserProfile(): Observable<UserProfile> {
    this._isLoading.set(true);
    return this.http.get<UserProfile>(`${this.API_URL}${environment.endpoints.user.profile}`)
      .pipe(
        tap(profile => {
          this._userProfile.set(profile);
          this._isLoading.set(false);
        }),
        tap(() => this._isLoading.set(false))
      );
  }

  getSoundCapsules(): Observable<SoundCapsule[]> {
    this._isLoading.set(true);
    return this.http.get<SoundCapsule[]>(`${this.API_URL}/users/sound-capsules`)
      .pipe(
        tap(capsules => {
          this._soundCapsules.set(capsules);
          this._isLoading.set(false);
        }),
        tap(() => this._isLoading.set(false))
      );
  }

  getSoundCapsuleByYear(year: number): Observable<SoundCapsule> {
    return this.http.get<SoundCapsule>(`${this.API_URL}/users/sound-capsules/${year}`);
  }

  updateProfile(profile: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.API_URL}${environment.endpoints.user.profile}`, profile)
      .pipe(tap(updated => this._userProfile.set(updated)));
  }

  getUserStats(): Observable<any> {
    return this.http.get(`${this.API_URL}${environment.endpoints.user.stats}`);
  }

  getRecentlyPlayed(limit: number = 20): Observable<RecentlyPlayedItem[]> {
    return this.http.get<RecentlyPlayedItem[]>(`${this.API_URL}${environment.endpoints.library.recentlyPlayed}?limit=${limit}`);
  }
}
