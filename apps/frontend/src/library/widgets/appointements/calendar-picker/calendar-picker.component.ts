import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, model, OnChanges, SimpleChanges } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
    selector: 'spr-calendar-picker',
    templateUrl: './calendar-picker.component.html',
    styleUrl: './calendar-picker.component.less',
    imports: [CommonModule, ReactiveFormsModule, FormsModule, NzButtonModule, NzIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPickerComponent implements OnChanges {
    public date = model<Date>()

    public weeks: Date[][] = [];
    public weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    public monthYearLabel = '';

    private cdRef = inject(ChangeDetectorRef);


    ngOnChanges(changes: SimpleChanges): void {
        if (changes['date']?.currentValue) this.updateCalendar();
    }

    public updateCalendar(): void {
        const currentDate = this.date() ?? new Date();
        const startDate = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
        const endDate = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
        const allDays = eachDayOfInterval({ start: startDate, end: endDate });

        this.weeks = [];
        for (let i = 0; i < allDays.length; i += 7) {
            this.weeks.push(allDays.slice(i, i + 7));
        }

        this.monthYearLabel = format(currentDate, 'MMMM yyyy', { locale: fr });
        this.monthYearLabel = this.monthYearLabel.charAt(0).toUpperCase() + this.monthYearLabel.slice(1);
        this.cdRef.markForCheck();
    }

    previousMonth(): void {
        const previousMonth = subMonths(this.date() ?? new Date(), 1);
        this.date.set(previousMonth);
        this.updateCalendar();
    }

    nextMonth(): void {
        const nextMonth = addMonths(this.date() ?? new Date(), 1);
        this.date.set(nextMonth);
        this.updateCalendar();
    }

    selectDate(date: Date): void {
        this.date.set(date);
        this.updateCalendar();
    }

    isSelected(date: Date): boolean {
        return this.date() !== null && isSameDay(date, this.date() ?? new Date());
    }

    isCurrentMonth(date: Date): boolean {
        return isSameMonth(date, this.date() ?? new Date());
    }

    isToday(date: Date): boolean {
        return isSameDay(date, new Date());
    }
}
