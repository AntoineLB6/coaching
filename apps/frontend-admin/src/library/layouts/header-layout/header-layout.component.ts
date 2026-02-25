import { Component, inject } from '@angular/core';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { SprPreventDefaultDirective } from '@frontend-shared/lib/common/directives/prevent-default.directive';
import { Roles } from '@shared/models/user/user.model';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { LogoutComponent } from '../../widgets/auth/logout/logout.component';

@Component({
    selector: 'spr-header-layout',
    standalone: true,
    imports: [AuthModule, NzIconModule, NzMenuModule, LogoutComponent, SprPreventDefaultDirective],
    templateUrl: './header-layout.component.html',
    styleUrls: ['./header-layout.component.less'],
})
export class HeaderLayoutComponent {
    private readonly authService = inject(AuthService);

    get user() {
        return this.authService.user;
    }

    readonly roleLabels: Record<Roles, string> = {
        [Roles.User]: 'Utilisateur',
        [Roles.Admin]: 'Admin',
        [Roles.Superadmin]: 'Superadmin',
    };

    getRoleLabel(role: Roles | undefined): string {
        if (!role) return '—';
        return this.roleLabels[role] ?? role;
    }
}
