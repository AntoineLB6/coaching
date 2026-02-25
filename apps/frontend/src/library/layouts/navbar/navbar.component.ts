import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';
@Component({
    selector: 'spr-navbar',
    standalone: true,
    imports: [NzMenuModule, NzIconModule, RouterLink],
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.less'],
})
export class NavbarComponent {}
