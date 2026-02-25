import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { AdminUserListItem } from '@frontend-shared/lib/common/api/user.api';
import { Subscription } from '@shared/types/stripe.types';
import { Roles } from '@shared/models/user/user.model';
import { environment } from '@shared/config/frontend.config';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';

interface PictureLike {
    filename?: string;
}

@Component({
    selector: 'spr-user-table',
    standalone: true,
    templateUrl: './user-table.component.html',
    styleUrls: ['./user-table.component.less'],
    imports: [CommonModule, NzTableModule, NzButtonModule],
})
export class UserTableComponent implements OnChanges {
    @Input() users: AdminUserListItem[] = [];
    @Output() editUser = new EventEmitter<AdminUserListItem>();

    readonly subscriptionLabels: Record<Subscription, string> = {
        [Subscription.BASIC]: 'Basic',
        [Subscription.PREMIUM]: 'Premium',
        [Subscription.PRO]: 'Pro',
    };

    readonly roleLabels: Record<Roles, string> = {
        [Roles.User]: 'Utilisateur',
        [Roles.Admin]: 'Admin',
        [Roles.Superadmin]: 'Superadmin',
    };

    ngOnChanges(changes: SimpleChanges) {
        if (changes['users']) {
            this.users = this.users ?? [];
        }
    }

    getSubscriptionLabel(type: Subscription | undefined): string {
        if (!type) return '—';
        return this.subscriptionLabels[type] ?? type;
    }

    getRoleLabel(role: Roles | undefined): string {
        if (!role) return '—';
        return this.roleLabels[role] ?? role;
    }

    getPictureUrl(user: AdminUserListItem): string | null {
        const picture = user?.picture as PictureLike | undefined;
        if (!picture || typeof picture !== 'object' || !picture.filename) return null;
        return `${environment.basePathWithoutApi}uploads/${picture.filename}`;
    }

    getInitials(user: AdminUserListItem): string {
        if (!user) return '?';
        const f = (user.firstName ?? '').trim().charAt(0);
        const l = (user.lastName ?? '').trim().charAt(0);
        if (f || l) return `${f}${l}`.toUpperCase();
        return (user.email ?? '?').charAt(0).toUpperCase();
    }

    onEdit(user: AdminUserListItem) {
        this.editUser.emit(user);
    }
}
