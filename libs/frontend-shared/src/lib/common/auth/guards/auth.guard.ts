import { inject, Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    canActivate(): Observable<boolean | UrlTree> {
        const isLoggedIn = this.authService.isAuthenticated();
        if (!isLoggedIn) return of(this.router.createUrlTree(['/auth/login']));
        return of(true);
    }
}
