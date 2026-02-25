import { Component } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'spr-sidebar-layout',
    standalone: true,
    imports: [NzLayoutModule, NzAvatarModule, NzMenuModule, NzIconModule, RouterLink],
    templateUrl: './sidebar-layout.component.html',
    styleUrls: ['./sidebar-layout.component.less'],
})
export class SidebarLayoutComponent {}
