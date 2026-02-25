import { Component } from '@angular/core';
import { ForgotPasswordComponent } from '../../../../library/widgets/auth/forgot-password/forgot-password.component';

@Component({
    selector: 'spr-forgot-password-page',
    standalone: true,
    imports: [ForgotPasswordComponent],
    templateUrl: './forgot-password-page.component.html',
    styleUrls: ['./forgot-password-page.component.less'],
})
export default class ForgotPasswordPageComponent {}
