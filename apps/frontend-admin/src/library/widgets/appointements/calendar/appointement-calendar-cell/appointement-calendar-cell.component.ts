import { CommonModule } from '@angular/common';
import { Component, TemplateRef, viewChild } from '@angular/core';
import { CalendarModule } from 'angular-calendar';

@Component({
    selector: 'spr-appointement-calendar-cell',
    templateUrl: './appointement-calendar-cell.component.html',
    standalone: true,
    imports: [CalendarModule, CommonModule],
})
export class AppointementCalendarCellComponent {
    public appointementCellTemplate = viewChild<TemplateRef<unknown>>('appointementCellTemplate');
}
