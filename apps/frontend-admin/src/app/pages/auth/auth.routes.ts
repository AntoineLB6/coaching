import { Routes } from '@angular/router';

export default [
    {
        path: '',
        loadComponent: () => import('./auth.page'),
        children: [
            { path: 'login', loadComponent: () => import('./login/login-page.component') },
            { path: 'forgot-password', loadComponent: () => import('./forgot-password/forgot-password-page.component') },
            { path: 'reset-password', loadComponent: () => import('./reset-password/reset-password-page.component') },
            { path: '**', pathMatch: 'full', redirectTo: 'login' },
        ],
    },
] as Routes;
