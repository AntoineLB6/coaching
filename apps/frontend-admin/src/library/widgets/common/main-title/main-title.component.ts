import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';

@Component({
    selector: 'spr-main-title',
    templateUrl: './main-title.component.html',
    styleUrls: ['./main-title.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzButtonModule, NzPopconfirmModule],
})
export class MainTitleComponent {
    @Input() label = 'Titre principal';
    @Input() btnLabel = 'Titre principal';
    @Input() showButton = false;

    @Output() btnClick = new EventEmitter<void>();
}
