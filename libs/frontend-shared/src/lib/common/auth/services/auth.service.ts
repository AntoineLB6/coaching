import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Roles } from '@shared/models/user/user.model';
import { decodeJwt } from '@shared/utils/jwt-utils';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { AuthAPI } from '../../api/auth.api';
import { UserAPI, UserWithStripe } from '../../api/user.api';
import { APP_PREFIX } from '../../tokens/app-prefix.token copy';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly appPrefix = inject(APP_PREFIX);
    private readonly accessTokenKey = `${this.appPrefix}_accessToken`;
    private readonly accessTokenExpiresAtKey = `${this.appPrefix}_accessTokenExpiresAt`;
    private user$: UserWithStripe | null = null;

    public get user(): UserWithStripe | null {
        return this.user$;
    }

    private set user(value: UserWithStripe | null) {
        this.user$ = value;
    }

    private readonly authApi = inject(AuthAPI);
    private readonly userApi = inject(UserAPI);
    private readonly router = inject(Router);

    login(email: string, password: string, rolesAccepted: string[] = [Roles.User]): Observable<void> {
        return this.authApi.login(email, password).pipe(
            tap(({ accessToken }) => this.setAccessToken(accessToken)),
            switchMap(() => this.userApi.getLoggedUser()),
            tap(user => {
                this.handleUser(user);
                if (!rolesAccepted.includes(user.role)) {
                    throw new Error(`Unauthorized role: ${user.role}`);
                }
            }),
            map(() => void 0),
            catchError(err => {
                this.handleLogoutCleanup();
                return throwError(() => err);
            }),
        );
    }

    register(payload: { firstName: string, lastName: string, email: string, password: string}, rolesAccepted: Roles[]): Observable<void> {
        return this.authApi.register(payload).pipe(
            switchMap(() => this.login(payload.email, payload.password, rolesAccepted)),
        );
    }

    logout(): void {
        this.authApi.logout().subscribe({
            next: () => {
                this.handleLogoutCleanup();
            },
        });
    }

    refreshToken(redirect = true): Observable<string> {
        return this.authApi.refresh().pipe(
            tap(({ accessToken }) => {
                this.setAccessToken(accessToken);
            }),
            map(res => res.accessToken),
            catchError(() => {
                this.handleLogoutCleanup(redirect);
                return throwError(() => new Error('Refresh token failed'));
            }),
        );
    }

    isAuthenticated(): boolean {
        return !!this.user;
    }

    authenticate(): Observable<boolean> {
        return this.userApi.getLoggedUser().pipe(
            map(user => this.handleUser(user)),
            catchError(() =>
                this.refreshToken(false).pipe(
                    switchMap(() => this.userApi.getLoggedUser()),
                    map(user => this.handleUser(user)),
                    catchError(() => {
                        this.clearTokens();
                        this.user = null;
                        return of(false);
                    }),
                ),
            ),
        );
    }

    refreshUser(): Observable<UserWithStripe | null> {
        return this.userApi.getLoggedUser().pipe(
            tap(user => this.handleUser(user)),
            catchError(() => {
                this.user = null;
                return of(null);
            }),
        );
    }

    getAccessToken(): string | null {
        return localStorage.getItem(this.accessTokenKey);
    }

    setAccessToken(accessToken: string): void {
        const decoded = decodeJwt(accessToken);
        const expiresAt = decoded?.exp ? decoded.exp * 1000 : Date.now() + 15 * 60 * 1000;

        localStorage.setItem(this.accessTokenKey, accessToken);
        localStorage.setItem(this.accessTokenExpiresAtKey, expiresAt.toString());
    }

    private handleUser(user: UserWithStripe): boolean {
        this.user = user;
        return true;
    }

    private handleLogoutCleanup(redirect = true): void {
        this.clearTokens();
        this.user = null;
        if (redirect) this.router.navigate(['/auth/login']);
    }

    private clearTokens(): void {
        localStorage.removeItem(this.accessTokenKey);
    }
}
