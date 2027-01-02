import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register-page').then((m) => m.RegisterPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'lyrics',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/lyrics-analyzer/lyrics-analyzer-page').then(
        (m) => m.LyricsAnalyzerPage,
      ),
  },
  {
    path: 'memory-cards',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/memory-cards/memory-cards-page').then((m) => m.MemoryCardsPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
