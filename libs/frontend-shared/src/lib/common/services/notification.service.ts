import { Injectable, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ApiErrorCode, ApiErrorResponse } from '@shared/types/api-error.types';
import { getErrorTranslation } from './error-translations';

export interface NotificationOptions {
    duration?: number;
    title?: string;
}

/**
 * Service centralisé pour les notifications utilisateur
 * Utilise ng-zorro NzMessageService pour les messages simples
 * et NzNotificationService pour les notifications avec titre
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
    private readonly message = inject(NzMessageService);
    private readonly notification = inject(NzNotificationService);

    /**
     * Affiche un message de succès
     */
    success(content: string, options: NotificationOptions = {}) {
        // if (options.title) {
        //     this.notification.success(options.title, content, {
        //         nzDuration: options.duration ?? 4000,
        //     });
        // } else {
            this.message.success(content, {
                nzDuration: options.duration ?? 4000,
            });
        // }
    }

    /**
     * Affiche un message d'erreur
     */
    error(content: string, options: NotificationOptions = {}) {
        // if (options.title) {
        //     this.notification.error(options.title, content, {
        //         nzDuration: options.duration ?? 6000,
        //     });
        // } else {
            this.message.error(content, {
                nzDuration: options.duration ?? 6000,
            });
        // }
    }

    /**
     * Affiche un message d'avertissement
     */
    warning(content: string, options: NotificationOptions = {}) {
        // if (options.title) {
        //     this.notification.warning(options.title, content, {
        //         nzDuration: options.duration ?? 5000,
        //     });
        // } else {
            this.message.warning(content, {
                nzDuration: options.duration ?? 5000,
            });
        // }
    }

    /**
     * Affiche un message d'information
     */
    info(content: string, options: NotificationOptions = {}) {
        // if (options.title) {
        //     this.notification.info(options.title, content, {
        //         nzDuration: options.duration ?? 4000,
        //     });
        // } else {
            this.message.info(content, {
                nzDuration: options.duration ?? 4000,
            });
        // }
    }

    /**
     * Affiche un message de chargement (retourne un ID pour pouvoir le fermer)
     */
    loading(content: string): string {
        return this.message.loading(content, { nzDuration: 0 }).messageId;
    }

    /**
     * Ferme un message de chargement
     */
    closeLoading(messageId: string) {
        this.message.remove(messageId);
    }

    /**
     * Gère une erreur API et affiche le message traduit
     */
    handleApiError(error: ApiErrorResponse | any, options: NotificationOptions = {}) {
        let content: string;

        if (error?.code) {
            // Erreur API avec code - utiliser la traduction
            content = getErrorTranslation(error.code as ApiErrorCode);
        } else if (error?.message) {
            // Erreur avec message mais sans code
            content = error.message;
        } else if (typeof error === 'string') {
            content = error;
        } else {
            content = getErrorTranslation(ApiErrorCode.UNKNOWN_ERROR);
        }

        this.error(content, {
            title: options.title ?? 'Erreur',
            duration: options.duration,
        });
    }
}
