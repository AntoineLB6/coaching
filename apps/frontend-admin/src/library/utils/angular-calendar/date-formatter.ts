import { CalendarDateFormatter, DateFormatterParams } from 'angular-calendar';
import { format } from 'date-fns';
import { Injectable } from '@angular/core';
import { fr } from 'date-fns/locale';

@Injectable()
export class AngularCalendarDateFormatter extends CalendarDateFormatter {
    public override dayViewHour({ date }: DateFormatterParams): string {
        return format(date, 'HH:mm', { locale: fr });
    }

    override weekViewHour({ date }: DateFormatterParams): string {
        return format(date, 'HH:mm', { locale: fr });
    }
}
