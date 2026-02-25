import { Component } from '@angular/core';
import { RegisterComponent } from '../../../../library/widgets/auth/register/register.component';

@Component({
    selector: 'spr-register-page',
    standalone: true,
    imports: [RegisterComponent],
    templateUrl: './register-page.component.html',
    styleUrls: ['./register-page.component.less'],
})
export default class RegisterPageComponent {}
