import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserAPI } from '@frontend-shared/lib/common/api/user.api';
import { AdminUserListItem } from '@frontend-shared/lib/common/api/user.api';
import { MainTitleComponent } from '../../../../../library/widgets/common/main-title/main-title.component';
import { UserTableComponent } from '../../../../../library/widgets/user/user-table/user-table.component';
import { UserEditModalComponent } from '../../../../../library/widgets/user/user-edit-modal/user-edit-modal.component';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
    selector: 'spr-user-list-page',
    standalone: true,
    imports: [MainTitleComponent, UserTableComponent, UserEditModalComponent, NzInputModule, ReactiveFormsModule],
    templateUrl: './user-list-page.component.html',
    styleUrls: ['./user-list-page.component.less'],
})
export default class UserListPageComponent implements OnInit {
    users: AdminUserListItem[] = [];
    loading = false;

    readonly searchControl = new FormControl('', { nonNullable: true });

    private readonly userApi = inject(UserAPI);
    private readonly destroyRef = inject(DestroyRef);
    private readonly modalService = inject(NzModalService);

    ngOnInit() {
        this.searchControl.valueChanges
            .pipe(
                debounceTime(200),
                distinctUntilChanged(),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe((term) => this.loadUsers(term.trim() || undefined));

        this.loadUsers();
    }

    loadUsers(search?: string) {
        this.loading = true;
        this.userApi.getListForAdmin(search).subscribe({
            next: (data) => {
                this.users = data;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
    }

    openEditModal(user: AdminUserListItem) {
        const modalRef = this.modalService.create({
            nzTitle: `Modifier : ${user.firstName} ${user.lastName}`,
            nzContent: UserEditModalComponent,
            nzData: { user },
            nzFooter: null,
        });
        modalRef.afterClose.subscribe((result) => {
            if (result) this.loadUsers(this.searchControl.value?.trim() || undefined);
        });
    }
}
