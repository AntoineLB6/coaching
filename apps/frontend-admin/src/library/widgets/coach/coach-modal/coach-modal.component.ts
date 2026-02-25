import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { getId } from '@shared/lib/get-id';
import { Coach } from '@shared/models/coach/coach.model';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';

interface CoachModalData {
    coach?: Coach;
}

@Component({
    selector: 'spr-coach-modal',
    standalone: true,
    templateUrl: './coach-modal.component.html',
    styleUrls: ['./coach-modal.component.less'],
    imports: [CommonModule, ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule],
})
export class CoachModalComponent implements OnInit {
    readonly nzModalData: CoachModalData = inject(NZ_MODAL_DATA);

    form = new FormGroup({
        firstName: new FormControl<string>('', [Validators.required]),
        lastName: new FormControl<string>('', [Validators.required]),
    });

    private readonly crud = injectCrud(Coach);
    private readonly modalRef = inject(NzModalRef);

    get isEditMode(): boolean {
        return !!this.nzModalData?.coach;
    }

    ngOnInit() {
        if (this.nzModalData?.coach) {
            this.form.patchValue({
                firstName: this.nzModalData.coach.firstName,
                lastName: this.nzModalData.coach.lastName,
            });
        }
    }

    submit() {
        if (this.form.valid) {
            const data = this.form.value as { firstName: string; lastName: string };

            if (this.isEditMode && this.nzModalData.coach) {
                this.crud.patch(`admin/coach/${getId(this.nzModalData.coach)}`, data).subscribe(() => {
                    this.modalRef.close(true);
                });
            } else {
                this.crud.post('admin/coach', data).subscribe(() => {
                    this.modalRef.close(true);
                });
            }
        }
    }

    cancel() {
        this.modalRef.close(false);
    }
}
