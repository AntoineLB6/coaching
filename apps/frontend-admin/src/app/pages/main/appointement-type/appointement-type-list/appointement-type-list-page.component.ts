import { Component, inject, viewChild } from '@angular/core';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AppointementTypeModalComponent } from '../../../../../library/widgets/appointement-type/appointement-type-modal/appointement-type-modal.component';
import { AppointementTypeTableComponent } from '../../../../../library/widgets/appointement-type/appointement-type-table/appointement-type-table.component';
import { MainTitleComponent } from '../../../../../library/widgets/common/main-title/main-title.component';

@Component({
    selector: 'spr-appointement-type-list-page',
    standalone: true,
    imports: [MainTitleComponent, AppointementTypeTableComponent],
    templateUrl: './appointement-type-list-page.component.html',
    styleUrls: ['./appointement-type-list-page.component.less'],
})
export default class AppointementTypeListPageComponent {
    private readonly modalService = inject(NzModalService);
    private readonly appointementTypeTable = viewChild(AppointementTypeTableComponent);

    openModal(appointementType?: AppointementType) {
        const modalRef = this.modalService.create({
            nzTitle: appointementType ? 'Modifier un type de cours' : 'Ajouter un type de cours',
            nzContent: AppointementTypeModalComponent,
            nzData: { appointementType },
            nzFooter: null,
        });

        modalRef.afterClose.subscribe((result) => {
            if (result) {
                this.appointementTypeTable()?.loadAppointementTypes();
            }
        });
    }
}
