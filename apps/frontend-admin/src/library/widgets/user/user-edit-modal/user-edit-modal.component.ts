import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserAPI, AdminUserListItem } from '@frontend-shared/lib/common/api/user.api';
import { getId } from '@shared/lib/get-id';
import { Roles } from '@shared/models/user/user.model';
import { Subscription } from '@shared/types/stripe.types';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { forkJoin } from 'rxjs';
import { NzMessageService } from 'ng-zorro-antd/message';

export interface UserEditModalData {
    user: AdminUserListItem;
}

@Component({
    selector: 'spr-user-edit-modal',
    standalone: true,
    templateUrl: './user-edit-modal.component.html',
    styleUrls: ['./user-edit-modal.component.less'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        NzFormModule,
        NzSelectModule,
        NzInputNumberModule,
        NzButtonModule,
    ],
})
export class UserEditModalComponent implements OnInit {
    readonly nzModalData: UserEditModalData = inject(NZ_MODAL_DATA);
    private readonly userApi = inject(UserAPI);
    private readonly modalRef = inject(NzModalRef);
    private readonly message = inject(NzMessageService);

    readonly roleOptions: { value: Roles; label: string }[] = [
        { value: Roles.User, label: 'Utilisateur' },
        { value: Roles.Admin, label: 'Admin' },
        { value: Roles.Superadmin, label: 'Superadmin' },
    ];

    readonly subscriptionOptions: { value: Subscription; label: string }[] = [
        { value: Subscription.BASIC, label: 'Basic' },
        { value: Subscription.PREMIUM, label: 'Premium' },
        { value: Subscription.PRO, label: 'Pro' },
    ];

    form = new FormGroup({
        role: new FormControl<Roles>(Roles.User, [Validators.required]),
        type: new FormControl<Subscription | null>(null),
        addCredits: new FormControl<number | null>(null, [Validators.min(0)]),
    });

    saving = false;

    ngOnInit() {
        const user = this.nzModalData?.user;
        if (user) {
            this.form.patchValue({
                role: user.role ?? Roles.User,
                type: user.stripeUser?.type ?? null,
                addCredits: null,
            });
        }
    }

    submit() {
        if (this.form.invalid) return;
        const user = this.nzModalData?.user;
        if (!user) return;
        const userId = getId(user);
        if (!userId) return;

        const { role, type, addCredits } = this.form.getRawValue();
        const roleChanged = role !== user.role;
        const typeChanged = type != null && type !== user.stripeUser?.type;
        const hasCreditsToAdd = addCredits != null && addCredits > 0;

        if (!roleChanged && !typeChanged && !hasCreditsToAdd) {
            this.message.info('Aucune modification.');
            return;
        }

        this.saving = true;
        const requests: ReturnType<UserAPI['patchUserAdmin'] | UserAPI['patchUserStripeAdmin']>[] = [];
        if (roleChanged && role != null) {
            requests.push(this.userApi.patchUserAdmin(userId, { role }));
        }
        if (typeChanged || hasCreditsToAdd) {
            const stripeBody: { type?: Subscription; addCredits?: number } = {};
            if (typeChanged && type != null) stripeBody.type = type;
            if (hasCreditsToAdd && addCredits != null) stripeBody.addCredits = addCredits;
            requests.push(this.userApi.patchUserStripeAdmin(userId, stripeBody));
        }

        if (requests.length === 0) {
            this.saving = false;
            return;
        }

        forkJoin(requests).subscribe({
            next: () => {
                this.message.success('Utilisateur mis à jour');
                this.modalRef.close(true);
            },
            error: () => {
                this.saving = false;
            },
        });
    }

    cancel() {
        this.modalRef.close(false);
    }
}
