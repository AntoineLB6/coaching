import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthAPI } from '@frontend-shared/lib/common/api/auth.api';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { decodeJwt } from '@shared/utils/jwt-utils';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';

@Component({
    selector: 'spr-reset-password',
    templateUrl: './reset-password.component.html',
    styleUrls: ['./reset-password.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, RouterModule],
})
export class ResetPasswordComponent implements OnInit {
    form: FormGroup;
    errorMessage = '';
    loading = false;
    token: string | null = null;
    isTokenValid = false;

    private readonly fb = inject(FormBuilder);
    private readonly route = inject(ActivatedRoute);
    private readonly authApi = inject(AuthAPI);
    private readonly router = inject(Router);

    constructor() {
        this.form = this.fb.group(
            {
                password: ['', Validators.required],
                confirmPassword: ['', Validators.required],
            },
            { validators: passwordsMatchValidator() },
        );
    }

    ngOnInit() {
        this.token = this.route.snapshot.queryParamMap.get('token');

        if (!this.token) return;

        try {
            const decoded = decodeJwt(this.token);
            if (!decoded) throw new Error('Invalid token');
            const now = Math.floor(Date.now() / 1000);

            if (decoded.exp < now) return;
            this.isTokenValid = true;
        } catch {
            /* empty */
        }
    }

    onSubmit(): void {
        if (this.form.invalid) return;
        if (!this.token) return;

        this.loading = true;
        const { password } = this.form.value;

        this.authApi.resetPassword(this.token, password).subscribe({
            next: () => this.router.navigate(['auth/login'], { replaceUrl: true }),
            error: () => {
                this.errorMessage = 'Erreur lors de la réinitialisation du mot de passe';
                this.loading = false;
            },
        });
    }
}

export function passwordsMatchValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
        const password = group.get('password');
        const confirm = group.get('confirmPassword');
        if (!password || !confirm) return null;

        const pwd = password.value ?? '';
        const conf = confirm.value ?? '';
        const currentErrors = confirm.errors ? { ...confirm.errors } : null;

        if (pwd !== conf) confirm.setErrors({ ...(currentErrors ?? {}), passwordsMismatch: true });
        return null;
    };
}
