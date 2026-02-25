import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { NotificationService } from '@frontend-shared/lib/common/services/notification.service';
import { passwordMatchValidator } from '@frontend-shared/lib/common/auth/validators/password-match.validator';
import { User } from '@shared/models/user/user.model';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'spr-user-edit-password-form',
    templateUrl: './user-edit-password-form.component.html',
    styleUrls: ['./user-edit-password-form.component.less'],
    imports: [CommonModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, NzIconModule],
})
export class UserEditPasswordFormComponent {
    form: FormGroup;
    errorMessage = '';
    loading = false;

    @Input() hideTitle = false;

    private readonly fb = inject(FormBuilder);
    private readonly userCrud = injectCrud(User);
    private readonly notificationService = inject(NotificationService);

    constructor() {
        this.form = this.fb.group(
            {
                password: ['', Validators.required],
                newPassword: ['', Validators.required],
                confirmPassword: ['', Validators.required],
            },
            { validators: passwordMatchValidator('newPassword', 'confirmPassword') },
        );
    }

    async onSubmit(): Promise<void> {
        if (this.form.invalid) return;

        this.loading = true;
        this.errorMessage = '';
        const payload = this.form.value;
        try {
            await firstValueFrom(this.userCrud.patch('user/password', payload));
            this.form.reset();
            this.notificationService.success('Mot de passe modifié avec succès');
        } catch (err) {
            this.notificationService.handleApiError(err);
        } finally {
            this.loading = false;
        }
    }
}
