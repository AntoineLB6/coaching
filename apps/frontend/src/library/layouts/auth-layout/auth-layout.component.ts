import { Component } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'spr-auth-layout',
    standalone: true,
    imports: [NzLayoutModule, NzIconModule, RouterModule],
    templateUrl: './auth-layout.component.html',
    styleUrls: ['./auth-layout.component.less'],
})
export class AuthLayoutComponent {}
