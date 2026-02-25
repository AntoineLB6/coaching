import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserProfileFormComponent } from '../../../../../library/widgets/user/user-profile-form/user-profile-form.component';
import { User } from '@shared/models/user/user.model';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { UserEditPasswordFormComponent } from '../../../../../library/widgets/user/user-edit-password-form/user-edit-password-form.component';
import { StripeProductAPI } from '@frontend-shared/lib/common/api/stripe-product.api';
import { UserAPI } from '@frontend-shared/lib/common/api/user.api';
import { firstValueFrom } from 'rxjs';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { CommonModule } from '@angular/common';
import { StripeUser } from '@shared/models/stripe/stripe-user.model';
import { Subscription } from '@shared/types/stripe.types';
import { environment } from '@shared/config/frontend.config';

interface UserWithStripe extends User {
    stripeUser?: StripeUser;
}

interface PictureLike {
    filename?: string;
}

@Component({
    selector: 'spr-user-profile-page',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        NzIconModule,
        UserProfileFormComponent,
        UserEditPasswordFormComponent,
    ],
    templateUrl: './user-profile-page.component.html',
    styleUrls: ['./user-profile-page.component.less'],
})
export default class UserProfilePageComponent implements OnInit {
    public user: UserWithStripe | null = null;
    public stripeUser: StripeUser | null = null;
    public billingPortalLoading = false;
    public billingPortalError: string | null = null;
    public pictureUploading = false;

    private readonly authService = inject(AuthService);
    private readonly api = inject(StripeProductAPI);
    private readonly userApi = inject(UserAPI);
    private readonly message = inject(NzMessageService);

    ngOnInit(): void {
        this.user = this.authService.user;
        this.stripeUser = this.user?.stripeUser ?? null;
    }

    onProfileSaved(): void {
        this.authService.refreshUser().subscribe((u) => {
            this.user = u ?? this.user;
        });
    }

    async openBillingPortal(): Promise<void> {
        this.billingPortalError = null;
        this.billingPortalLoading = true;
        const returnUrl = typeof window !== 'undefined' ? `${window.location.origin}/user/profile` : undefined;
        try {
            const res = await firstValueFrom(
                this.api.post<{ url: string }>('stripe/billing-portal', { return_url: returnUrl })
            );
            if (res?.url) {
                window.location.href = res.url;
            }
        } catch (e: unknown) {
            const err = e as { status?: number };
            if (err?.status === 401) {
                this.billingPortalError = 'Vous n’avez pas encore d’abonnement. Créez-en un pour gérer votre facturation.';
            } else {
                this.billingPortalError = 'Impossible d’ouvrir le portail de facturation. Réessayez plus tard.';
            }
        } finally {
            this.billingPortalLoading = false;
        }
    }

    getInitials(): string {
        if (!this.user) return '?';
        const f = (this.user.firstName ?? '').trim().charAt(0);
        const l = (this.user.lastName ?? '').trim().charAt(0);
        if (f || l) return `${f}${l}`.toUpperCase();
        return (this.user.email ?? '?').charAt(0).toUpperCase();
    }

    getPictureUrl(): string | null {
        const picture = this.user?.picture as PictureLike | undefined;
        if (!picture || typeof picture !== 'object' || !picture.filename) return null;
        return `${environment.basePathWithoutApi}uploads/${picture.filename}`;
    }

    onPictureSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;
        this.pictureUploading = true;
        this.userApi.uploadProfilePicture(file).subscribe({
            next: (updated) => {
                this.user = updated ?? this.user;
                this.stripeUser = updated?.stripeUser ?? this.stripeUser ?? null;
                this.message.success('Photo de profil mise à jour');
            },
            error: () => {
                this.message.error('Impossible de mettre à jour la photo');
            },
            complete: () => {
                this.pictureUploading = false;
                input.value = '';
            },
        });
    }

    logout(): void {
        this.authService.logout();
    }

    getSubscriptionLabel(): string {
        if (!this.stripeUser) return 'Aucun abonnement';
        const labels: Record<Subscription, string> = {
            [Subscription.BASIC]: 'Basique',
            [Subscription.PRO]: 'Pro',
            [Subscription.PREMIUM]: 'Premium',
        };
        return labels[this.stripeUser.type] || this.stripeUser.type;
    }

    getSubscriptionBadgeClass(): string {
        if (!this.stripeUser || !this.stripeUser.isActive) return 'subscription-badge--inactive';
        const classes: Record<Subscription, string> = {
            [Subscription.BASIC]: 'subscription-badge--basic',
            [Subscription.PRO]: 'subscription-badge--pro',
            [Subscription.PREMIUM]: 'subscription-badge--premium',
        };
        return classes[this.stripeUser.type] || 'subscription-badge--basic';
    }
}
