import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_SCOPE } from '../tokens/scope.token';

@Injectable()
export class ScopeInterceptor implements HttpInterceptor {
    private scope = inject(API_SCOPE);

    intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        if (!req.url.includes(':scope')) {
            return next.handle(req);
        }

        const scopedUrl = req.url.replace(':scope', this.scope);

        const normalizedURL = scopedUrl.replace(/([^:]\/)\/+/g, '$1');


        const scopedReq = req.clone({
            url: normalizedURL,
        });

        return next.handle(scopedReq);
    }
}
