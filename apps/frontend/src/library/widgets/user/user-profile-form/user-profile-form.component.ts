import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { NotificationService } from '@frontend-shared/lib/common/services/notification.service';
import { User } from '@shared/models/user/user.model';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'spr-user-profile-form',
    templateUrl: './user-profile-form.component.html',
    styleUrls: ['./user-profile-form.component.less'],
    imports: [CommonModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, NzIconModule],
})
export class UserProfileFormComponent implements OnChanges {
    form: FormGroup;
    errorMessage = '';
    loading = false;

    @Input() user: User | null = null;
    @Input() hideTitle = false;
    @Output() userSaved = new EventEmitter<User>();

    ngOnChanges(): void {
        if (this.user) {
            this.form.patchValue(this.user);
        }
    }

    private readonly fb = inject(FormBuilder);
    private readonly userCrud = injectCrud(User);
    private readonly notificationService = inject(NotificationService);

    constructor() {
        this.form = this.fb.group(
            {
                firstName: ['', Validators.required],
                lastName: ['', Validators.required],
                email: ['', [Validators.required, Validators.email]],
            }
        );
    }

    async onSubmit(): Promise<void> {
        if (this.form.invalid) return;

        this.loading = true;
        this.errorMessage = '';
        const payload = this.form.value;
        try {
            this.user = await firstValueFrom(this.userCrud.patch('user', payload));
            this.userSaved.emit(this.user);
            this.notificationService.success('Profil mis à jour avec succès');
        } catch (err) {
            this.notificationService.handleApiError(err);
        } finally {
            this.loading = false;
        }
    }
}
