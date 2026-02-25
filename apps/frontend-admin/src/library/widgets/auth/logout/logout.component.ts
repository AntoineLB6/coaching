import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';

@Component({
    selector: 'spr-logout',
    templateUrl: './logout.component.html',
    styleUrls: ['./logout.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzButtonModule, NzPopconfirmModule],
})
export class LogoutComponent {
    @Input() label = 'Se déconnecter';
    @Input() disabled = false;
    @Input() loading = false;

    @Input() confirmTitle = 'Confirmer la déconnexion';
    @Input() okText = 'Oui, me déconnecter';
    @Input() cancelText = 'Annuler';

    @Output() logout = new EventEmitter<void>();

    private readonly auth = inject(AuthService);

    async executeLogout() {
        this.logout.emit();
        this.auth.logout();
    }
}
