import { Component } from '@angular/core';
import { SuccessComponent } from '../../../../library/widgets/auth/success/success.component';

@Component({
    selector: 'spr-success-page',
    standalone: true,
    imports: [SuccessComponent],
    templateUrl: './success-page.component.html',
    styleUrls: ['./success-page.component.less'],
})
export default class SuccessPageComponent {}
