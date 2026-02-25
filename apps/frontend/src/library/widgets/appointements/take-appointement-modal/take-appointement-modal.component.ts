import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CommonModule } from '@angular/common';
import { NzDividerModule } from 'ng-zorro-antd/divider';

@Component({
    selector: 'spr-take-appointement-modal',
    templateUrl: './take-appointement-modal.component.html',
    styleUrl: './take-appointement-modal.component.less',
    imports: [CommonModule, ReactiveFormsModule, NzFormModule, FormsModule, NzButtonModule, NzDividerModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeAppointementModalComponent implements OnInit {
    readonly nzModalData = inject(NZ_MODAL_DATA);

    form = new FormGroup({
        date: new FormControl<Date | null>(null),
        clientName: new FormControl<string | null>(null),
        clientPhoneNumber: new FormControl<string | null>(null, [
            Validators.required,
            Validators.pattern(/^((\+|00)33\s?|0)[1-9](\s?\d{2}){4}$/),
        ]),
        clientEmail: new FormControl<string | null>(null, [Validators.required, Validators.email]),
    });

    constructor(private http: HttpClient, private modalRef: NzModalRef, private message: NzMessageService) {}

    async ngOnInit() {
        this.form.reset({
            date: this.nzModalData.date,
        });
    }

    submitAppointement(event: Event) {
        event.preventDefault();

        if (this.form.valid) {
            const formData = {
                date: this.form.value.date,
                client: {
                    name: this.form.value.clientName,
                    phone: this.form.value.clientPhoneNumber,
                    email: this.form.value.clientEmail,
                }
            };
            this.http.post(`http://localhost:3000/api/public/appointement/`, formData).subscribe({
                next: () => {
                    this.modalRef.close();
                    this.message.success('Votre rendez-vous a bien été pris en compte', {
                        nzDuration: 10000,
                    });
                },
                error: (err) => console.error(err),
            });
        } else {
            console.log('Formulaire invalide', this.form);
        }
    }
}
