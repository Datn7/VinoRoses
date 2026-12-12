import { Routes } from '@angular/router';
import { HomePage } from './pages/home-page';

export const routes: Routes = [
  { path: '', component: HomePage },
  // The page a QR card opens. Loaded separately so the shop does not carry its code.
  { path: 'love/:id', loadComponent: () => import('./pages/love-page').then((m) => m.LovePage) },
  { path: '**', redirectTo: '' },
];
