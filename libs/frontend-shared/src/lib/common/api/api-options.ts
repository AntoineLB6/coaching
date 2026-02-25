import { HttpContext, HttpHeaders, HttpParams } from '@angular/common/http';
import { SKIP_ERROR_NOTIFICATION, CUSTOM_ERROR_MESSAGE } from '../interceptors/error.interceptor';

/**
 * Options pour les appels API
 * Combine les options personnalisées avec les options HTTP standard d'Angular
 */
export interface ApiCallOptions {
    /**
     * Si true, désactive l'affichage automatique des erreurs
     */
    skipErrorNotification?: boolean;
    
    /**
     * Message d'erreur personnalisé à afficher en cas d'erreur
     */
    customErrorMessage?: string;
    
    /**
     * Options HTTP standard Angular
     */
    headers?: HttpHeaders | { [header: string]: string | string[] };
    params?: HttpParams | { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> };
    reportProgress?: boolean;
    withCredentials?: boolean;
    responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
    observe?: 'body' | 'events' | 'response';
}

/**
 * Construit le contexte HTTP à partir des options API
 */
export function buildHttpContext(options?: ApiCallOptions): HttpContext {
    let context = new HttpContext();
    
    if (options?.skipErrorNotification) {
        context = context.set(SKIP_ERROR_NOTIFICATION, true);
    }
    
    if (options?.customErrorMessage) {
        context = context.set(CUSTOM_ERROR_MESSAGE, options.customErrorMessage);
    }
    
    return context;
}

/**
 * Fusionne les options API avec les options HTTP
 */
export function mergeHttpOptions(options?: ApiCallOptions): Record<string, unknown> {
    const context = buildHttpContext(options);
    
    // Extraire les options personnalisées et garder les options HTTP standard
    const { skipErrorNotification, customErrorMessage, ...httpOptions } = options || {};
    
    return {
        ...httpOptions,
        context,
    };
}
