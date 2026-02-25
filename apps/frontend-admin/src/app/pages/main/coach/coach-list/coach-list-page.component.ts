import { Component, inject, viewChild } from '@angular/core';
import { Coach } from '@shared/models/coach/coach.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { CoachModalComponent } from '../../../../../library/widgets/coach/coach-modal/coach-modal.component';
import { CoachTableComponent } from '../../../../../library/widgets/coach/coach-table/coach-table.component';
import { MainTitleComponent } from '../../../../../library/widgets/common/main-title/main-title.component';

@Component({
    selector: 'spr-coach-list-page',
    standalone: true,
    imports: [MainTitleComponent, CoachTableComponent],
    templateUrl: './coach-list-page.component.html',
    styleUrls: ['./coach-list-page.component.less'],
})
export default class CoachListPageComponent {
    private readonly modalService = inject(NzModalService);
    private readonly coachTable = viewChild(CoachTableComponent);

    openModal(coach?: Coach) {
        const modalRef = this.modalService.create({
            nzTitle: coach ? 'Modifier un coach' : 'Ajouter un coach',
            nzContent: CoachModalComponent,
            nzData: { coach },
            nzFooter: null,
        });

        modalRef.afterClose.subscribe((result) => {
            if (result) {
                this.coachTable()?.loadCoaches();
            }
        });
    }
}
