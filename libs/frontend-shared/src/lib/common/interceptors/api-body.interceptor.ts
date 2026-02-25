import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { isset } from '@shared/lib/isset';

/**
 * Api Body Interceptor
 * Automatically converts json payload to upload payload when a file is included in the query.
 */
@Injectable()
export class ApiBodyInterceptor implements HttpInterceptor {
    /** @ignore */
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        if (!req.body) return next.handle(req);
        const isUpload = hasBlobFields(req.body);
        const body = isUpload ? createUploadBody(req.body) : req.body;
        return next.handle(req.clone({ body: body }));
    }
}

/** @internal */
function hasBlobFields(body: any): boolean {
    if (!isset(body)) return false;
    return Object.values(body).some((value) => isBlobArray(value) || isBlobValue(value));
}

/** @internal */
function createUploadBody(body: any): FormData {
    const formData = new FormData();
    if (!isset(body)) return formData;
    const jsonBody: Record<string, any> = {};
    for (const key in body) {
        const value = body[key];
        if (isBlobValue(value)) {
            appendBlob(formData, key, value);
        } else if (isBlobArray(value)) {
            value.forEach((blob) => appendBlob(formData, key, blob));
        } else {
            jsonBody[key] = value;
        }
    }
    if (Object.keys(jsonBody).length) formData.append('_jsonBody', JSON.stringify(jsonBody));
    return formData;
}

function isBlobValue(value: any): value is Blob {
    return value instanceof Blob;
}

function isBlobArray(value: any): value is Blob[] {
    if (!Array.isArray(value)) return false;
    if (!value.length) return false;
    if (!value.every(isBlobValue)) return false;
    return true;
}

function appendBlob(formData: FormData, key: string, blob: Blob) {
    formData.append(key, blob, blob instanceof File ? blob.name : undefined);
}
