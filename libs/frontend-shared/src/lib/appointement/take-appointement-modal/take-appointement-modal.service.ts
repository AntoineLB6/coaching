import { Injectable, inject } from '@angular/core';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Observable } from 'rxjs';
import { TakeAppointementModalComponent } from './take-appointement-modal.component';
import { Appointement } from '@shared/models/appointement/appointement.model';
import { SprMongoId } from '@shared/types/mongo';

@Injectable({
    providedIn: 'root',
})
export class TakeAppointementModalService {
    private readonly modalService = inject(NzModalService);

    open(appointement?: Appointement | SprMongoId): Observable<unknown> {
        const isEdit = appointement != null;
        const modalRef = this.modalService.create({
            nzTitle: isEdit ? 'Modifier le rendez-vous' : 'Prendre rendez-vous',
            nzContent: TakeAppointementModalComponent,
            nzData: {
                appointement,
            },
            nzFooter: null,
        });

        return modalRef.afterClose;
    }
}
