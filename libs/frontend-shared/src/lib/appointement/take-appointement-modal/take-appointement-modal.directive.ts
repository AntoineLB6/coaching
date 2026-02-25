import { Directive, EventEmitter, HostListener, inject, Input, Output } from '@angular/core';
import { TakeAppointementModalService } from './take-appointement-modal.service';
import { Appointement } from '@shared/models/appointement/appointement.model';

@Directive({
    selector: '[sprTakeAppointementModal]',
    standalone: true,
})
export class TakeAppointementModalDirective {
    @Input() appointement?: Appointement;
    @Output() refreshAppointements = new EventEmitter<void>();

    private readonly takeAppointementModalService = inject(TakeAppointementModalService);

    @HostListener('click', ['$event']) onClick(event: MouseEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.openModal();
    }

    private openModal() {
        const afterClose = this.takeAppointementModalService.open(this.appointement);

        afterClose.subscribe(() => {
            this.refreshAppointements.emit();
        });
    }
}
