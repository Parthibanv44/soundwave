import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Song, Artist, Album, Playlist, SearchResponse, Page } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Songs
  getSongs(page = 0, size = 20): Observable<Page<Song>> {
    return this.http.get<Page<Song>>(`${this.base}/songs`, { params: { page, size } });
  }

  getSongById(id: number): Observable<Song> {
    return this.http.get<Song>(`${this.base}/songs/${id}`);
  }

  getTopSongs(limit = 10): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.base}/songs/top`, { params: { limit } });
  }

  // Artists
  getArtists(page = 0, size = 20): Observable<Page<Artist>> {
    return this.http.get<Page<Artist>>(`${this.base}/artists`, { params: { page, size } });
  }

  getArtistById(id: number): Observable<Artist> {
    return this.http.get<Artist>(`${this.base}/artists/${id}`);
  }

  getArtistAlbums(artistId: number): Observable<Album[]> {
    return this.http.get<Album[]>(`${this.base}/artists/${artistId}/albums`);
  }

  followArtist(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/artists/${id}/follow`, {});
  }

  unfollowArtist(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/artists/${id}/follow`);
  }

  // Albums
  getAlbumById(id: number): Observable<Album> {
    return this.http.get<Album>(`${this.base}/albums/${id}`);
  }

  // Playlists
  getMyPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(`${this.base}/playlists`);
  }

  getPlaylistById(id: number): Observable<Playlist> {
    return this.http.get<Playlist>(`${this.base}/playlists/${id}`);
  }

  createPlaylist(name: string, description?: string): Observable<Playlist> {
    return this.http.post<Playlist>(`${this.base}/playlists`, { name, description, isPublic: true });
  }

  updatePlaylist(id: number, data: Partial<Playlist>): Observable<Playlist> {
    return this.http.put<Playlist>(`${this.base}/playlists/${id}`, data);
  }

  deletePlaylist(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/playlists/${id}`);
  }

  addSongToPlaylist(playlistId: number, songId: number): Observable<Playlist> {
    return this.http.post<Playlist>(`${this.base}/playlists/${playlistId}/songs/${songId}`, {});
  }

  removeSongFromPlaylist(playlistId: number, songId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/playlists/${playlistId}/songs/${songId}`);
  }

  // User
  getMyProfile(): Observable<any> {
    return this.http.get(`${this.base}/users/me`);
  }

  getLikedSongs(): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.base}/users/me/liked-songs`);
  }

  likeSong(songId: number): Observable<void> {
    return this.http.post<void>(`${this.base}/users/me/liked-songs/${songId}`, {});
  }

  unlikeSong(songId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/users/me/liked-songs/${songId}`);
  }

  getHistory(limit = 20): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.base}/users/me/history`, { params: { limit } });
  }

  // Search
  search(query: string, limit = 10): Observable<SearchResponse> {
    return this.http.get<SearchResponse>(`${this.base}/search`, { params: { q: query, limit } });
  }
}
