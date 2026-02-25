import { Routes } from '@angular/router';
import { AuthGuard } from '@frontend-shared/lib/common/auth/guards/auth.guard';

export default [
    {
        path: '',
        loadComponent: () => import('./main.page'),
        children: [
            { path: 'appointement', loadComponent: () => import('./appointement/appointement-page.component') },
            { path: 'my-courses', loadComponent: () => import('./my-courses/my-courses-page.component') },
            // { path: 'shop', loadComponent: () => import('./shop/shop-page.component') },
            { path: 'prices', loadComponent: () => import('./prices/prices-page.component') },
            { path: 'subscription-success', loadComponent: () => import('./subscription-success/subscription-success-page.component') },
            { path: 'pack-success', loadComponent: () => import('./pack-success/pack-success-page.component') },
            { path: 'about', loadComponent: () => import('./about/about-page.component') },
            { path: 'user', canActivate: [AuthGuard], loadChildren: () => import('./user/user.routes') },
            { path: 'home', loadComponent: () => import('./home/home-page.component') },
            { path: '**', pathMatch: 'full', redirectTo: 'home' },
        ],
    },
] as Routes;
