import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { Roles } from '@shared/models/user/user.model';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
    selector: 'spr-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, NzIconModule, RouterModule],
})
export class LoginComponent {
    form: FormGroup;
    errorMessage = '';
    loading = false;

    private readonly fb = inject(FormBuilder);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    constructor() {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required],
        });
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
        const { email, password } = this.form.value;

        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        const productId = this.route.snapshot.queryParamMap.get('productId');

        this.authService.login(email, password, [Roles.Admin, Roles.Superadmin, Roles.User]).subscribe({
            next: () => {
                if (redirect) {
                    const queryParams = productId ? { productId } : {};
                    this.router.navigate([redirect], { queryParams, replaceUrl: true });
                } else {
                    this.router.navigate(['/auth', 'success'], { queryParams: { action: 'login' }, replaceUrl: true });
                }
            },
            error: () => {
                this.errorMessage = 'Email ou mot de passe invalide';
                this.loading = false;
            },
        });
    }
}
