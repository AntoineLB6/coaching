import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { getId } from '@shared/lib/get-id';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';

interface AppointementTypeModalData {
    appointementType?: AppointementType;
}

@Component({
    selector: 'spr-appointement-type-modal',
    standalone: true,
    templateUrl: './appointement-type-modal.component.html',
    styleUrls: ['./appointement-type-modal.component.less'],
    imports: [CommonModule, ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule],
})
export class AppointementTypeModalComponent implements OnInit {
    readonly nzModalData: AppointementTypeModalData = inject(NZ_MODAL_DATA);

    form = new FormGroup({
        name: new FormControl<string>('', [Validators.required]),
    });

    private readonly crud = injectCrud(AppointementType);
    private readonly modalRef = inject(NzModalRef);

    get isEditMode(): boolean {
        return !!this.nzModalData?.appointementType;
    }

    ngOnInit() {
        if (this.nzModalData?.appointementType) {
            this.form.patchValue({
                name: this.nzModalData.appointementType.name,
            });
        }
    }

    submit() {
        if (this.form.valid) {
            const data = this.form.value as { name: string };

            if (this.isEditMode && this.nzModalData.appointementType) {
                this.crud.patch(`admin/appointement-type/${getId(this.nzModalData.appointementType)}`, data).subscribe(() => {
                    this.modalRef.close(true);
                });
            } else {
                this.crud.post('admin/appointement-type', data).subscribe(() => {
                    this.modalRef.close(true);
                });
            }
        }
    }

    cancel() {
        this.modalRef.close(false);
    }
}
