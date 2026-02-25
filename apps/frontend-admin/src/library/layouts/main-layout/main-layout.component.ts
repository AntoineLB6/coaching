import { Component } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { RouterModule } from '@angular/router';
import { SidebarLayoutComponent } from '../sidebar-layout/sidebar-layout.component';
import { HeaderLayoutComponent } from '../header-layout/header-layout.component';
@Component({
    selector: 'spr-main-layout',
    standalone: true,
    imports: [NzLayoutModule, NzIconModule, RouterModule, SidebarLayoutComponent, HeaderLayoutComponent],
    templateUrl: './main-layout.component.html',
    styleUrls: ['./main-layout.component.less'],
})
export class MainLayoutComponent {}
