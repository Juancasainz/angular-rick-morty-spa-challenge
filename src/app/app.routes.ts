import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: ':resource/:id',
    loadComponent: () => import('./features/detail/detail.component').then((m) => m.DetailComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
