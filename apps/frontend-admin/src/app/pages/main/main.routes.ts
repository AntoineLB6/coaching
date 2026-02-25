import { Routes } from '@angular/router';

export default [
    {
        path: '',
        loadComponent: () => import('./main.page'),
        children: [
            { path: 'calendar', loadComponent: () => import('./calendar/calendar-page.component') },
            { path: 'coach', loadComponent: () => import('./coach/coach-list/coach-list-page.component') },
            { path: 'appointement-type', loadComponent: () => import('./appointement-type/appointement-type-list/appointement-type-list-page.component') },
            { path: 'product', loadComponent: () => import('./product/product-list/product-list-page.component') },
            { path: 'user', loadComponent: () => import('./user/user-list/user-list-page.component') },
            { path: 'home', loadComponent: () => import('./home/home-page.component') },
            { path: '**', pathMatch: 'full', redirectTo: 'home' },
        ],
    },
] as Routes;
