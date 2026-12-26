import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/lyrics-analyzer/lyrics-analyzer-page').then(
        (m) => m.LyricsAnalyzerPage,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
