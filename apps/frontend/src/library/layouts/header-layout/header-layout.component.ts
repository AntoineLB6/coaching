import { Component, inject } from '@angular/core';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { RouterLink } from '@angular/router';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'spr-header-layout',
    standalone: true,
    imports: [NzLayoutModule, NzAvatarModule, NzMenuModule, NzIconModule, RouterLink, NzPopconfirmModule, CommonModule],
    templateUrl: './header-layout.component.html',
    styleUrls: ['./header-layout.component.less'],
})
export class HeaderLayoutComponent {
    readonly auth = inject(AuthService);
    menuOpen = false;

    toggleMenu(): void {
        this.menuOpen = !this.menuOpen;
    }

    closeMenu(): void {
        this.menuOpen = false;
    }

    getInitials(): string {
        const u = this.auth.user;
        if (!u) return '?';
        const f = (u.firstName ?? '').trim().charAt(0);
        const l = (u.lastName ?? '').trim().charAt(0);
        if (f || l) return `${f}${l}`.toUpperCase();
        return (u.email ?? '?').charAt(0).toUpperCase();
    }
}
