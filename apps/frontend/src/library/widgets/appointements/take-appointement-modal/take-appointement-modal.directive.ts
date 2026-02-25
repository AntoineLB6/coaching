import { Directive, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { TakeAppointementModalComponent } from './take-appointement-modal.component';
import { NzModalService } from 'ng-zorro-antd/modal';

@Directive({
    selector: '[sprTakeAppointementModal]',
})
export class TakeAppointementModalDirective {
    @Input() date: Date = new Date();
    @Output() refreshAppointements = new EventEmitter<void>();

    constructor(private modalService: NzModalService) {}

    @HostListener('click', ['$event']) onClick(event: MouseEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.openModal();
    }

    private openModal() {
        const modalRef = this.modalService.create({
            nzTitle: 'Prendre rendez-vous',
            nzContent: TakeAppointementModalComponent,
            nzData: {
                date: this.date,
            },
            nzFooter: null,
        });

        modalRef.afterClose.subscribe(() => {
            console.log('hihi');
            this.refreshAppointements.emit();
        });
    }
}
