import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { AppointementWithParticipants } from './confirm-book-modal.data';

@Component({
    selector: 'spr-confirm-book-modal',
    standalone: true,
    imports: [CommonModule, NzButtonModule, NzIconModule],
    templateUrl: './confirm-book-modal.component.html',
    styleUrl: './confirm-book-modal.component.less',
})
export class ConfirmBookModalComponent {
    readonly modalData = inject(NZ_MODAL_DATA);
    private readonly modalRef = inject(NzModalRef);

    get appointement(): AppointementWithParticipants {
        return this.modalData.appointement;
    }

    get typeLabel(): string {
        return this.modalData.typeLabel ?? '';
    }

    get timeRange(): string {
        return this.modalData.timeRange ?? '';
    }

    get coachName(): string {
        return this.modalData.coachName ?? '';
    }

    get dateLabel(): string {
        return this.modalData.dateLabel ?? '';
    }

    cancel(): void {
        this.modalRef.close(false);
    }

    confirm(): void {
        const onConfirm = this.modalData.onConfirm;
        if (typeof onConfirm === 'function') {
            onConfirm();
        }
        this.modalRef.close(true);
    }
}
