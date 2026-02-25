import { Component, inject, ViewChild } from '@angular/core';
import { TakeAppointementModalService } from '@frontend-shared/lib/appointement/take-appointement-modal/take-appointement-modal.service';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { AppointementCalendarComponent } from '../../../../library/widgets/appointements/calendar/appointement-calendar/appointement-calendar.component';
import { MainTitleComponent } from '../../../../library/widgets/common/main-title/main-title.component';

@Component({
    selector: 'spr-calendar-page',
    standalone: true,
    imports: [AppointementCalendarComponent, MainTitleComponent, NzModalModule],
    templateUrl: './calendar-page.component.html',
    styleUrls: ['./calendar-page.component.less'],
})
export default class CalendarPageComponent {
    @ViewChild(AppointementCalendarComponent) appointementCalendarComponent!: AppointementCalendarComponent;

    private readonly takeAppointementModalService = inject(TakeAppointementModalService);

    public openModal() {
        const afterClose = this.takeAppointementModalService.open();

        afterClose.subscribe(() => {
            this.refreshAppointements();
        });
    }

    public refreshAppointements() {
        this.appointementCalendarComponent.refresh();
    }
}
