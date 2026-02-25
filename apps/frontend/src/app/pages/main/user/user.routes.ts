import { Routes } from '@angular/router';

export default [
    {
        path: '',
        children: [
            { path: 'profile', loadComponent: () => import('./user-profile/user-profile-page.component') },
            { path: '**', pathMatch: 'full', redirectTo: 'profile' },
        ],
    },
] as Routes;
