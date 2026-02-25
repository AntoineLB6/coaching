import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { passwordMatchValidator } from '@frontend-shared/lib/common/auth/validators/password-match.validator';
import { Roles } from '@shared/models/user/user.model';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';

@Component({
    selector: 'spr-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, RouterModule],
})
export class RegisterComponent {
    form: FormGroup;
    errorMessage = '';
    loading = false;

    private readonly fb = inject(FormBuilder);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    constructor() {
        this.form = this.fb.group(
            {
                firstName: ['', Validators.required],
                lastName: ['', Validators.required],
                email: ['', [Validators.required, Validators.email]],
                password: ['', Validators.required],
                confirmPassword: ['', Validators.required],
            },
            { validators: passwordMatchValidator() },
        );
    }

    getQueryParams() {
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        const productId = this.route.snapshot.queryParamMap.get('productId');
        const params: { redirect?: string; productId?: string } = {};
        if (redirect) params.redirect = redirect;
        if (productId) params.productId = productId;
        return params;
    }

    onSubmit(): void {
        if (this.form.invalid) return;

        this.loading = true;
        const payload = this.form.value;

        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        const productId = this.route.snapshot.queryParamMap.get('productId');

        this.authService.register(payload, [Roles.Admin, Roles.Superadmin, Roles.User]).subscribe({
            next: () => {
                if (redirect) {
                    const queryParams = productId ? { productId } : {};
                    this.router.navigate([redirect], { queryParams, replaceUrl: true });
                } else {
                    this.router.navigate(['/auth', 'success'], { queryParams: { action: 'register' }, replaceUrl: true });
                }
            },
            error: () => {
                this.errorMessage = 'Email ou mot de passe invalide';
                this.loading = false;
            },
        });
    }
}
