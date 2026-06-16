import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home-page/home-page').then(m => m.HomePage),
  },
  {
    path: 'game',
    loadComponent: () => import('./pages/game-page/game-page').then(m => m.GamePage),
  },
  { path: '**', redirectTo: '' },
];
