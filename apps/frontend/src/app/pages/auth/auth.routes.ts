import { Routes } from '@angular/router';

export default [
    {
        path: '',
        loadComponent: () => import('./auth.page'),
        children: [
            { path: 'success', loadComponent: () => import('./success/success-page.component') },
            { path: 'login', loadComponent: () => import('./login/login-page.component') },
            { path: 'register', loadComponent: () => import('./register/register-page.component') },
            { path: 'forgot-password', loadComponent: () => import('./forgot-password/forgot-password-page.component') },
            { path: 'reset-password', loadComponent: () => import('./reset-password/reset-password-page.component') },
            { path: '**', pathMatch: 'full', redirectTo: 'login' },
        ],
    },
] as Routes;
