import { HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { isTokenExpiredOrNear } from '@shared/utils/jwt-utils';
import { AuthService } from '../services/auth.service';
import { APP_PREFIX } from '../../tokens/app-prefix.token copy';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private readonly authService = inject(AuthService);
    private readonly appPrefix = inject(APP_PREFIX);

    intercept(req: HttpRequest<unknown>, next: HttpHandler) {
        if (req.url.includes('/auth') || req.url.includes('/public')) return next.handle(req);

        const accessToken = this.authService.getAccessToken();
        if ((!accessToken || isTokenExpiredOrNear(this.appPrefix + '_accessTokenExpiresAt')) && !req.url.includes('/user/logged')) {
            return this.authService.refreshToken().pipe(
                switchMap(newToken => {
                    const cloned = req.clone({
                        setHeaders: {
                            Authorization: `Bearer ${newToken}`,
                        },
                    });
                    return next.handle(cloned);
                }),
                catchError(() => {
                    this.authService.logout();
                    return throwError(() => new Error('Session expirée'));
                }),
            );
        }

        const clonedReq = accessToken ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } }) : req;

        return next.handle(clonedReq);
    }
}
