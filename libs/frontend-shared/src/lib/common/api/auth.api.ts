import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_TYPE, AppType } from '../tokens/app-type.token';
import { BaseAPI } from './base.api';

interface AuthResponse {
    accessToken: string;
    refreshToken: string;
}

interface RefreshResponse {
    accessToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthAPI extends BaseAPI {
    private readonly appType: AppType = inject(APP_TYPE);

    public login(email: string, password: string): Observable<AuthResponse> {
        return this.post('public/auth/login', { email, password }, { 
            withCredentials: true,
            headers: this.getAuthHeaders()
        });
    }

    public logout(): Observable<void> {
        return this.post('public/auth/logout', {}, { 
            withCredentials: true,
            headers: this.getAuthHeaders()
        });
    }
    
    public refresh(): Observable<RefreshResponse> {
        return this.post('public/auth/refresh', {}, { 
            withCredentials: true,
            headers: this.getAuthHeaders()
        });
    }

    public register(payload: { firstName: string, lastName: string, email: string, password: string}): Observable<AuthResponse> {
        return this.post('public/auth/register', payload);
    }
    
    public forgotPassword(email: string): Observable<void> {
        return this.post('public/auth/forgot-password', { email });
    }

    public resetPassword(token: string, newPassword: string): Observable<void> {
        return this.post('public/auth/reset-password', { token, password: newPassword });
    }

    private getAuthHeaders() {
        return { 'X-App-Type': this.appType };
    }
}
