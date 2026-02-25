import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '@shared/config/frontend.config';
import { Observable } from 'rxjs';
import { ApiCallOptions, mergeHttpOptions } from './api-options';

@Injectable({ providedIn: 'root' })
export class BaseAPI {
    private readonly baseApiPath: string = environment.basePath;

    private readonly http = inject(HttpClient);

    /**
     * Effectue une requête GET
     * @param path - Chemin de l'API
     * @param options - Options de l'appel API (skipErrorNotification, customErrorMessage, httpOptions)
     */
    public get<T>(path = '', options?: ApiCallOptions): Observable<T> {
        return this.http.get<T>(`${this.baseApiPath}${path}`, mergeHttpOptions(options));
    }

    /**
     * Effectue une requête POST
     * @param path - Chemin de l'API
     * @param body - Corps de la requête
     * @param options - Options de l'appel API
     */
    public post<T>(path = '', body: unknown = {}, options?: ApiCallOptions): Observable<T> {
        return this.http.post<T>(`${this.baseApiPath}${path}`, body, mergeHttpOptions(options));
    }

    /**
     * Effectue une requête PATCH
     * @param path - Chemin de l'API
     * @param body - Corps de la requête
     * @param options - Options de l'appel API
     */
    public patch<T>(path = '', body: unknown = {}, options?: ApiCallOptions): Observable<T> {
        return this.http.patch<T>(`${this.baseApiPath}${path}`, body, mergeHttpOptions(options));
    }

    /**
     * Effectue une requête DELETE
     * @param path - Chemin de l'API
     * @param options - Options de l'appel API
     */
    public delete<T>(path = '', options?: ApiCallOptions): Observable<T> {
        return this.http.delete<T>(`${this.baseApiPath}${path}`, mergeHttpOptions(options));
    }
}
