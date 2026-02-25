import { Routes } from '@angular/router';

export const appRoutes: Routes = [
    { path: 'auth', loadChildren: () => import('./pages/auth/auth.routes') },
    { path: '', loadChildren: () => import('./pages/main/main.routes') },
    { path: '**', pathMatch: 'full', redirectTo: '' },
];
