// ===== Core Domain Models =====

export interface User {
  id: number;
  email: string;
  username: string;
  displayName?: string;
  bio?: string;
  createdAt?: string;
  role: 'USER' | 'ADMIN';
  avatarUrl?: string;
}

export interface Artist {
  id: number;
  name: string;
  bio?: string;
  imageUrl?: string;
  verified: boolean;
  followersCount?: number;
  genres?: string[];
}

export interface Album {
  id: number;
  title: string;
  artist: Artist;
  coverUrl?: string;
  releaseDate?: string;
  albumType: 'ALBUM' | 'EP' | 'SINGLE';
  trackCount?: number;
}

export interface Song {
  id: number;
  title: string;
  artist: Artist;
  album?: Album;
  durationSecs: number;
  coverUrl?: string;
  genre?: string;
  playCount: number;
  liked: boolean;
}

export interface Playlist {
  id: number;
  name: string;
  description?: string;
  coverUrl?: string;
  owner: Partial<User>;
  isPublic: boolean;
  trackCount: number;
  songs?: Song[];
}

export interface SoundCapsule {
  id: number;
  year: number;
  title: string;
  description?: string;
  topSongs: Song[];
  topArtists: Artist[];
  topGenres: string[];
  totalMinutesListened: number;
}

export interface RecentlyPlayedItem {
  song: Song;
  playedAt: string;
}

export interface UserProfile {
  user: User;
  topArtists: Artist[];
  topSongs: Song[];
  topGenres: string[];
  recentlyPlayed: Song[];
  soundCapsules: SoundCapsule[];
  stats: {
    totalSongsLiked: number;
    totalPlaylistsCreated: number;
    totalFollowers: number;
    totalFollowing: number;
  };
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface SearchResponse {
  songs: Song[];
  artists: Artist[];
  albums: Album[];
  totalResults: number;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
