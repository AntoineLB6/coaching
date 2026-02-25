import { Injectable, inject } from '@angular/core';
import {
    HttpInterceptor,
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpErrorResponse,
    HttpContextToken,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';
import { ApiErrorCode, ApiErrorResponse } from '@shared/types/api-error.types';

/**
 * Token pour désactiver l'affichage automatique des erreurs
 * Usage: this.http.get(url, { context: new HttpContext().set(SKIP_ERROR_NOTIFICATION, true) })
 */
export const SKIP_ERROR_NOTIFICATION = new HttpContextToken<boolean>(() => false);

/**
 * Token pour personnaliser le message d'erreur
 * Usage: this.http.get(url, { context: new HttpContext().set(CUSTOM_ERROR_MESSAGE, 'Mon message') })
 */
export const CUSTOM_ERROR_MESSAGE = new HttpContextToken<string>(() => '');

/**
 * Intercepteur HTTP pour la gestion centralisée des erreurs
 * Affiche automatiquement les messages d'erreur sauf si désactivé via context
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
    private readonly notification = inject(NotificationService);

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        return next.handle(request).pipe(
            catchError((error: HttpErrorResponse) => {
                // Vérifier si on doit skip la notification
                const skipNotification = request.context.get(SKIP_ERROR_NOTIFICATION);
                const customMessage = request.context.get(CUSTOM_ERROR_MESSAGE);

                if (!skipNotification) {
                    this.handleError(error, customMessage);
                }

                return throwError(() => error);
            })
        );
    }

    private handleError(error: HttpErrorResponse, customMessage?: string) {
        // Ne pas afficher d'erreur pour certains cas
        if (this.shouldSkipError(error)) {
            return;
        }

        if (customMessage) {
            this.notification.error(customMessage);
            return;
        }

        // Essayer de parser la réponse comme ApiErrorResponse
        const apiError = error.error as ApiErrorResponse;
        
        if (apiError?.code) {
            // Erreur API structurée - utiliser le service qui traduit
            this.notification.handleApiError(apiError);
        } else if (error.status === 0) {
            // Erreur réseau (serveur inaccessible)
            this.notification.error('Impossible de contacter le serveur. Vérifiez votre connexion.', {
                title: 'Erreur réseau',
            });
        } else if (error.status >= 500) {
            // Erreur serveur
            this.notification.error('Une erreur serveur s\'est produite. Veuillez réessayer.', {
                title: 'Erreur serveur',
            });
        } else {
            // Autre erreur - utiliser le message si disponible
            const message = apiError?.message || error.message || 'Une erreur s\'est produite';
            this.notification.error(message);
        }
    }

    /**
     * Détermine si l'erreur doit être ignorée
     */
    private shouldSkipError(error: HttpErrorResponse): boolean {
        const apiError = error.error as ApiErrorResponse;

        // Ne pas afficher d'erreur pour le token absent
        // (le refresh token sera tenté automatiquement par l'auth interceptor)
        if (apiError?.code === ApiErrorCode.TOKEN_MISSING) {
            return true;
        }

        // Ne pas afficher d'erreur pour les requêtes d'authentification qui échouent
        // (gérées par le composant de login)
        if (error.url?.includes('/auth/login') && error.status === 401) {
            return true;
        }

        // Ne pas afficher d'erreur pour le refresh token qui échoue
        // (géré par l'auth interceptor qui redirige vers login)
        if (error.url?.includes('/auth/refresh')) {
            return true;
        }

        return false;
    }
}
