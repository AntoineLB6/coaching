import { Routes } from '@angular/router';
import { AuthGuard } from '@frontend-shared/lib/common/auth/guards/auth.guard';

export const appRoutes: Routes = [
    { path: 'auth', loadChildren: () => import('./pages/auth/auth.routes') },
    { path: '', canActivate: [AuthGuard], loadChildren: () => import('./pages/main/main.routes') },
    { path: '**', pathMatch: 'full', redirectTo: '' },
];
