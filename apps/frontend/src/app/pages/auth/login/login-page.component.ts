import { Component } from '@angular/core';
import { LoginComponent } from '../../../../library/widgets/auth/login/login.component';

@Component({
    selector: 'spr-login-page',
    standalone: true,
    imports: [LoginComponent],
    templateUrl: './login-page.component.html',
    styleUrls: ['./login-page.component.less'],
})
export default class LoginPageComponent {}
