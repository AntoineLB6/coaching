import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { getId } from '@shared/lib/get-id';
import { Appointement, AppointementStatus } from '@shared/models/appointement/appointement.model';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { Coach } from '@shared/models/coach/coach.model';
import { SprMongoId } from '@shared/types/mongo';
import { addMinutes, differenceInMinutes, format, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { AppointementAPI } from '../../common/api/appointement.api';
import { AppointementParticipantAPI } from '../../common/api/appointement-participant.api';
import { injectCrud } from '../../common/api/crud.api';
import { AppointementParticipant } from '@shared/models/appointement/appointement-participant.model';

@Component({
    selector: 'spr-take-appointement-modal',
    templateUrl: './take-appointement-modal.component.html',
    styleUrl: './take-appointement-modal.component.less',
    imports: [CommonModule, ReactiveFormsModule, NzFormModule, FormsModule, NzAlertModule, NzButtonModule, NzCheckboxModule, NzDividerModule, NzDatePickerModule, NzSelectModule, NzInputNumberModule],
})
export class TakeAppointementModalComponent implements OnInit {
    public readonly nzModalData = inject(NZ_MODAL_DATA);
    private readonly modalRef = inject(NzModalRef);
    private readonly message = inject(NzMessageService);
    private readonly modalService = inject(NzModalService);
    private readonly appointementCrud = injectCrud(Appointement);
    private readonly appointementApi = inject(AppointementAPI);
    private readonly appointementParticipantApi = inject(AppointementParticipantAPI);
    private readonly coachCrud = injectCrud(Coach);
    private readonly appointementTypeCrud = injectCrud(AppointementType);

    public coaches: Coach[] = [];
    public appointementTypes: AppointementType[] = [];
    public getId = getId;
    /** Id du RDV en cours d’édition (rempli au clic sur un event) */
    public appointementId: SprMongoId | null = null;
    /** Participants du RDV en mode édition */
    public participants: AppointementParticipant[] = [];
    public cancelLoading = false;
    /** True si le RDV chargé est annulé (on masque le bouton d’annulation et on affiche un bandeau). */
    public isAppointementCancelled = false;

    public form = new FormGroup({
        startDate: new FormControl<Date | null>(null),
        endDate: new FormControl<Date | null>(null),
        nbParticipants: new FormControl<number | null>(null),
        durationInMinutes: new FormControl<number | null>(null),
        type: new FormControl<SprMongoId | null>(null),
        coach: new FormControl<SprMongoId | null>(null),
        repeatEnabled: new FormControl<boolean>(false),
        repeatUntil: new FormControl<Date | null>(null),
    });

    async ngOnInit() {
        this.loadCoaches();
        this.loadAppointementTypes();
        this.form.get('repeatEnabled')?.valueChanges.subscribe((enabled) => {
            const ctrl = this.form.get('repeatUntil');
            if (enabled) {
                ctrl?.setValidators([(c) => (c.value ? null : { required: true })]);
            } else {
                ctrl?.clearValidators();
                ctrl?.setValue(null);
            }
            ctrl?.updateValueAndValidity();
        });
        const appointementInput = this.nzModalData?.appointement;
        if (appointementInput != null) {
            const id = typeof appointementInput === 'string' ? appointementInput : getId(appointementInput);
            this.appointementId = id ?? null;
            if (this.appointementId) {
                this.appointementApi.getById(this.appointementId).subscribe({
                    next: (appointement) => {
                        this.isAppointementCancelled = appointement?.status === AppointementStatus.Cancelled || (appointement as { status?: string })?.status === 'cancelled';
                        this.patchFormWithAppointement(appointement);
                    },
                    error: (err) => console.error('Erreur chargement RDV', err),
                });
                this.appointementParticipantApi.getByAppointementAdmin(this.appointementId).subscribe({
                    next: (list) => (this.participants = list ?? []),
                    error: () => (this.participants = []),
                });
                return;
            }
        }
        this.form.reset({
            startDate: this.nzModalData?.startDate ?? null,
            endDate: null,
            nbParticipants: null,
            durationInMinutes: null,
            type: null,
            coach: null,
            repeatEnabled: false,
            repeatUntil: null,
        });
    }

    private patchFormWithAppointement(a: Appointement) {
        const start = a.startDate ? new Date(a.startDate) : null;
        const end = a.endDate ? new Date(a.endDate) : null;
        const duration = start && end ? differenceInMinutes(end, start) : null;
        const typeId = a.type ? getId(a.type) ?? null : null;
        this.form.reset({
            startDate: start,
            endDate: end,
            nbParticipants: a.nbParticipants ?? null,
            durationInMinutes: duration,
            type: typeId,
            coach: a.coach ? getId(a.coach) ?? null : null,
            repeatEnabled: false,
            repeatUntil: null,
        });
    }

    loadAppointementTypes() {
        this.appointementTypeCrud.get('public/appointement-type').subscribe((types) => {
            this.appointementTypes = types;
        });
    }

    loadCoaches() {
        this.coachCrud.get('admin/coach').subscribe((coaches) => {
            this.coaches = coaches;
        });
    }

    get repeatWeekdayLabel(): string {
        const start = this.form.value.startDate;
        if (!start) return 'ce jour';
        return format(start, 'EEEE', { locale: fr });
    }

    repeatUntilDisabledDate = (current: Date): boolean => {
        const start = this.form.value.startDate;
        if (!start) return true;
        return startOfDay(current) < startOfDay(start);
    };

    cancelAppointement(): void {
        if (!this.appointementId) return;
        this.modalService.confirm({
            nzTitle: 'Annuler ce rendez-vous ?',
            nzContent: 'Tous les participants recevront un email d’annulation. Le créneau passera au statut « annulé ».',
            nzOkText: 'Oui, annuler',
            nzOkDanger: true,
            nzCancelText: 'Non',
            nzOnOk: () => {
                this.cancelLoading = true;
                return new Promise<void>((resolve, reject) => {
                    this.appointementApi.cancelByAdmin(this.appointementId!).subscribe({
                        next: () => {
                            this.message.success('Rendez-vous annulé. Les participants ont été notifiés par email.');
                            this.modalRef.close(true);
                            resolve();
                        },
                        error: () => {
                            this.cancelLoading = false;
                            reject();
                        },
                    });
                });
            },
        });
    }

    submitAppointement(event: Event) {
        event.preventDefault();

        if (!this.form.valid) {
            return;
        }
        const formValue = this.form.value;
        const start = formValue.startDate ?? new Date();
        const end =
            formValue.endDate ?? addMinutes(start, formValue.durationInMinutes ?? 0);

        const isRepeat = !this.appointementId && formValue.repeatEnabled && formValue.repeatUntil;
        const formData: Partial<Appointement> & { coach?: SprMongoId; repeatUntil?: string } = {
            startDate: start,
            endDate: end,
            nbParticipants: formValue.nbParticipants ?? undefined,
            type: formValue.type ?? undefined,
            coach: formValue.coach ?? undefined,
        };
        if (isRepeat && formValue.repeatUntil) {
            formData.repeatUntil = formValue.repeatUntil.toISOString();
        }

        if (this.appointementId) {
            this.appointementCrud.patch(`admin/appointement/${this.appointementId}`, formData).subscribe({
                next: () => {
                    this.modalRef.close();
                    this.message.success('Rendez-vous mis à jour', { nzDuration: 5000 });
                },
                error: (err) => console.error(err),
            });
        } else {
            this.appointementCrud.post('admin/appointement', formData).subscribe({
                next: (result) => {
                    this.modalRef.close();
                    const count = Array.isArray(result) ? result.length : 1;
                    this.message.success(
                        count > 1
                            ? `${count} créneaux ont été créés.`
                            : 'Votre rendez-vous a bien été pris en compte',
                        { nzDuration: count > 1 ? 5000 : 10000 }
                    );
                },
                error: (err) => console.error(err),
            });
        }
    }
}
