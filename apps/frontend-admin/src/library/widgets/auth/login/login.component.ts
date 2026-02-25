import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { Roles } from '@shared/models/user/user.model';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';

@Component({
    selector: 'spr-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzFormModule, NzButtonComponent, RouterModule],
})
export class LoginComponent {
    form: FormGroup;
    errorMessage = '';
    loading = false;

    private readonly fb = inject(FormBuilder);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    constructor() {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required],
        });
    }

    onSubmit(): void {
        if (this.form.invalid) return;

        this.loading = true;
        const { email, password } = this.form.value;

        this.authService.login(email, password, [Roles.Admin, Roles.Superadmin]).subscribe({
            next: () => this.router.navigate(['/calendar'], { replaceUrl: true }),
            error: () => {
                this.errorMessage = 'Email ou mot de passe invalide';
                this.loading = false;
            },
        });
    }
}
