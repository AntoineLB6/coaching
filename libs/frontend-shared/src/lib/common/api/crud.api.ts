import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '@shared/config/frontend.config';
import { plainToInstance } from 'class-transformer';
import { Observable, map } from 'rxjs';
import { ApiCallOptions, mergeHttpOptions } from './api-options';

export function injectCrud<T>(cls: new (...args: unknown[]) => T, resourcePath = ''): CrudAPI<T> {
    const http = inject(HttpClient);
    return new CrudAPI<T>(cls, resourcePath, http);
}

class CrudAPI<T> {
    private readonly baseApiPath: string = environment.basePath;

    constructor(private readonly cls: new (...args: unknown[]) => T, private readonly resourcePath: string, private readonly http: HttpClient) {}

    /**
     * Récupère une liste de ressources
     * @param path - Chemin additionnel
     * @param options - Options de l'appel API (skipErrorNotification, customErrorMessage)
     */
    public get(path = '', options?: ApiCallOptions): Observable<T[]> {
        return this.http.get<unknown[]>(
            `${this.baseApiPath}${this.resourcePath}${path}`,
            mergeHttpOptions(options)
        ).pipe(map(data => plainToInstance(this.cls, data)));
    }

    /**
     * Crée une ressource
     * @param path - Chemin additionnel
     * @param body - Corps de la requête
     * @param options - Options de l'appel API
     */
    public post(path = '', body: Partial<T>, options?: ApiCallOptions): Observable<T> {
        return this.http.post<unknown>(
            `${this.baseApiPath}${this.resourcePath}${path}`,
            body,
            mergeHttpOptions(options)
        ).pipe(map(data => plainToInstance(this.cls, data)));
    }

    /**
     * Met à jour une ressource
     * @param path - Chemin additionnel
     * @param body - Corps de la requête
     * @param options - Options de l'appel API
     */
    public patch(path = '', body: Partial<T>, options?: ApiCallOptions): Observable<T> {
        return this.http.patch<unknown>(
            `${this.baseApiPath}${this.resourcePath}${path}`,
            body,
            mergeHttpOptions(options)
        ).pipe(map(data => plainToInstance(this.cls, data)));
    }

    /**
     * Supprime une ressource
     * @param path - Chemin additionnel
     * @param options - Options de l'appel API
     */
    public delete(path = '', options?: ApiCallOptions): Observable<T> {
        return this.http.delete<unknown>(
            `${this.baseApiPath}${this.resourcePath}${path}`,
            mergeHttpOptions(options)
        ).pipe(map(data => plainToInstance(this.cls, data)));
    }
}
