import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, inject, TemplateRef, viewChild } from '@angular/core';
import { AppointementAPI } from '@frontend-shared/lib/common/api/appointement.api';
import { Appointement, AppointementStatus } from '@shared/models/appointement/appointement.model';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { CalendarEvent, CalendarModule, CalendarView, DAYS_OF_WEEK } from 'angular-calendar';
import { AppointementCalendarCellComponent } from '../appointement-calendar-cell/appointement-calendar-cell.component';
import { AppointementCalendarHeaderComponent } from '../appointement-calendar-header/appointement-calendar-header.component';
import { TakeAppointementModalService } from '@frontend-shared/lib/appointement/take-appointement-modal/take-appointement-modal.service';
import { getId } from '@shared/lib/get-id';

@Component({
    selector: 'spr-appointement-calendar',
    templateUrl: './appointement-calendar.component.html',
    standalone: true,
    imports: [CalendarModule, CommonModule, AppointementCalendarCellComponent, AppointementCalendarHeaderComponent],
})
export class AppointementCalendarComponent implements AfterViewInit {
    private readonly appointementApi = inject(AppointementAPI);
    public appointementCalendarCellComponent = viewChild(AppointementCalendarCellComponent);
    private readonly takeAppointementModalService = inject(TakeAppointementModalService);

    public appointementCellTemplate?: TemplateRef<unknown>;

    public weekStartsOn: number = DAYS_OF_WEEK.MONDAY;
    public view: CalendarView = CalendarView.Month;
    public viewDate: Date = new Date();
    public events: CalendarEvent[] = [];
    public showAll = false;

    ngAfterViewInit(): void {
        this.appointementCellTemplate = this.appointementCalendarCellComponent()?.appointementCellTemplate();
        this.refresh();
    }

    /** Fond plus clair (#9BA88E), bordure gauche primary (#7A8F6B). */
    private static readonly EVENT_COLOR = {
        primary: '#9BA88E',
        secondary: '#9BA88E',
        borderLight: '#7A8F6B',
    };

    /** RDV annulé : grisé. */
    private static readonly EVENT_COLOR_CANCELLED = {
        primary: '#B0B0B0',
        secondary: '#B0B0B0',
        borderLight: '#8C8C8C',
    };

    getTypeName(type: AppointementType | { name?: string } | unknown): string {
        if (typeof type === 'object' && type !== null && 'name' in type) {
            return (type as { name: string }).name;
        }
        return 'Activité';
    }

    refresh() {
        this.appointementApi.get<Appointement[]>('admin/appointement').subscribe({
            next: appointments => {
                const events = appointments
                    .filter(a => !!a?.startDate && !!a?.endDate)
                    .map(a => {
                        const isCancelled = a?.status === AppointementStatus.Cancelled || (a as { status?: string })?.status === 'cancelled';
                        const title = this.getTypeName(a.type) + (isCancelled ? ' (annulé)' : '');
                        return {
                            id: getId(a),
                            start: new Date(a.startDate ?? new Date()),
                            end: new Date(a.endDate ?? new Date()),
                            title,
                            color: isCancelled ? AppointementCalendarComponent.EVENT_COLOR_CANCELLED : AppointementCalendarComponent.EVENT_COLOR,
                        };
                    });
                this.events = events as CalendarEvent[];
            },
            error: err => {
                console.error('Erreur lors de la récupération des rendez-vous', err);
            },
        });
    }

    getEventColor(event: unknown): string {
        const ev = event as CalendarEvent;
        return ev.color?.primary ?? '#7A8F6B';
    }

    public openModal(event: CalendarEvent) {
        const afterClose = this.takeAppointementModalService.open(getId(event.id));

        afterClose.subscribe(() => {
            this.refresh();
        });  
    }
}
