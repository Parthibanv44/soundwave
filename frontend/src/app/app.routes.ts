import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
  {
    path: 'home',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    canActivate: [authGuard]
  },
  {
    path: 'search',
    loadComponent: () => import('./features/search/search.component').then(m => m.SearchComponent),
    canActivate: [authGuard]
  },
  {
    path: 'library',
    loadComponent: () => import('./features/library/library.component').then(m => m.LibraryComponent),
    canActivate: [authGuard]
  },
  {
    path: 'playlist/:id',
    loadComponent: () => import('./features/playlist/playlist-detail.component').then(m => m.PlaylistDetailComponent),
    canActivate: [authGuard]
  },
  {
    path: 'artist/:id',
    loadComponent: () => import('./features/artist/artist-detail.component').then(m => m.ArtistDetailComponent),
    canActivate: [authGuard]
  },
  {
    path: 'album/:id',
    loadComponent: () => import('./features/album/album-detail.component').then(m => m.AlbumDetailComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '/home' }
];
