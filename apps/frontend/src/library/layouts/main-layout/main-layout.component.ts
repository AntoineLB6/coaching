import { Component } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { HeaderLayoutComponent } from '../header-layout/header-layout.component';
@Component({
    selector: 'spr-main-layout',
    standalone: true,
    imports: [NzLayoutModule, HeaderLayoutComponent],
    templateUrl: './main-layout.component.html',
    styleUrls: ['./main-layout.component.less'],
})
export class MainLayoutComponent {}
