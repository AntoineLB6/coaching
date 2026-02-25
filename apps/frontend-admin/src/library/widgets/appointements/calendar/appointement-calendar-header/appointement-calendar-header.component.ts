import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CalendarModule, CalendarView } from 'angular-calendar';

@Component({
    selector: 'spr-appointement-calendar-header',
    templateUrl: './appointement-calendar-header.component.html',
    standalone: true,
    imports: [CalendarModule, CommonModule],
})
export class AppointementCalendarHeaderComponent {
    @Input() view!: CalendarView;
    @Input() viewDate!: Date;
    @Input() locale = 'fr';
    @Output() viewChange = new EventEmitter<CalendarView>();
    @Output() viewDateChange = new EventEmitter<Date>();

    CalendarView = CalendarView;
}
