import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'lyrics',
    loadComponent: () =>
      import('./features/lyrics-analyzer/lyrics-analyzer-page').then((m) => m.LyricsAnalyzerPage),
  },
  {
    path: 'memory-cards',
    loadComponent: () =>
      import('./features/memory-cards/memory-cards-page').then((m) => m.MemoryCardsPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
