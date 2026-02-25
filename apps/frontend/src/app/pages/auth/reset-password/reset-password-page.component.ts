import { Component } from '@angular/core';
import { ResetPasswordComponent } from '../../../../library/widgets/auth/reset-password/reset-password.component';

@Component({
    selector: 'spr-reset-password-page',
    standalone: true,
    imports: [ResetPasswordComponent],
    templateUrl: './reset-password-page.component.html',
    styleUrls: ['./reset-password-page.component.less'],
})
export default class ResetPasswordPageComponent {}
