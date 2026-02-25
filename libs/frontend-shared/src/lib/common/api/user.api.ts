import { Injectable } from '@angular/core';
import { StripeUser } from '@shared/models/stripe/stripe-user.model';
import { User, Roles } from '@shared/models/user/user.model';
import { Observable } from 'rxjs';
import { BaseAPI } from './base.api';
import { ApiCallOptions } from './api-options';
import { Subscription } from '@shared/types/stripe.types';
import { SprMongoId } from '@shared/types/mongo';

export interface UserWithStripe extends User {
    stripeUser?: StripeUser;
}

export interface AdminUserStripeInfo {
    type: Subscription;
    remainingCredits: number;
}

export interface AdminUserListItem extends Omit<User, 'password'> {
    stripeUser?: AdminUserStripeInfo | null;
}

@Injectable({ providedIn: 'root' })
export class UserAPI extends BaseAPI {
    public getLoggedUser(options?: ApiCallOptions): Observable<UserWithStripe> {
        return this.get(':scope/user/logged', options);
    }

    /** Met à jour l’image de profil (multipart/form-data). Retourne l’utilisateur mis à jour avec stripeUser. */
    public uploadProfilePicture(file: File, options?: ApiCallOptions): Observable<UserWithStripe> {
        return this.patch<UserWithStripe>(':scope/user/picture', { picture: file }, options);
    }

    public getListForAdmin(search?: string, options?: ApiCallOptions): Observable<AdminUserListItem[]> {
        const params = search?.trim() ? { search: search.trim() } : undefined;
        return this.get<AdminUserListItem[]>(':scope/user', { ...options, params });
    }

    public patchUserAdmin(userId: SprMongoId, body: { role?: Roles }, options?: ApiCallOptions): Observable<AdminUserListItem & User> {
        return this.patch<AdminUserListItem & User>(`:scope/user/${userId}`, body, options);
    }

    public patchUserStripeAdmin(
        userId: SprMongoId,
        body: { type?: Subscription; addCredits?: number },
        options?: ApiCallOptions
    ): Observable<StripeUser> {
        return this.patch<StripeUser>(`:scope/stripe/user/${userId}`, body, options);
    }
}
