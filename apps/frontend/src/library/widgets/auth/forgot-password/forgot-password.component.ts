import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthAPI } from '@frontend-shared/lib/common/api/auth.api';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';

@Component({
    selector: 'spr-forgot-password',
    templateUrl: './forgot-password.component.html',
    styleUrls: ['./forgot-password.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, RouterModule],
})
export class ForgotPasswordComponent {
    form: FormGroup;
    errorMessage = '';
    loading = false;

    private readonly fb = inject(FormBuilder);
    private readonly authApi = inject(AuthAPI);
    private readonly router = inject(Router);

    constructor() {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
        });
    }

    onSubmit(): void {
        if (this.form.invalid) return;

        this.loading = true;
        const { email } = this.form.value;

        this.authApi.forgotPassword(email).subscribe({
            next: () => this.router.navigate(['auth/reset-password'], { replaceUrl: true }),
            error: () => {
                this.errorMessage = 'Email invalide';
                this.loading = false;
            },
        });
    }
}
