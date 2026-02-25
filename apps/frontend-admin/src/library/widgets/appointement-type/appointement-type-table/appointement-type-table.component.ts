import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { getId } from '@shared/lib/get-id';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTableModule } from 'ng-zorro-antd/table';

@Component({
    selector: 'spr-appointement-type-table',
    standalone: true,
    templateUrl: './appointement-type-table.component.html',
    styleUrls: ['./appointement-type-table.component.less'],
    imports: [CommonModule, NzTableModule, NzButtonModule, NzPopconfirmModule],
})
export class AppointementTypeTableComponent implements OnInit {
    public appointementTypes: AppointementType[] = [];

    @Output() editAppointementType = new EventEmitter<AppointementType>();

    private readonly crud = injectCrud(AppointementType);

    ngOnInit() {
        this.loadAppointementTypes();
    }

    loadAppointementTypes() {
        this.crud.get('admin/appointement-type').subscribe((data: AppointementType[]) => {
            this.appointementTypes = data;
        });
    }

    onEdit(type: AppointementType) {
        this.editAppointementType.emit(type);
    }

    onDelete(type: AppointementType) {
        this.crud.delete(`admin/appointement-type/${getId(type)}`).subscribe(() => {
            this.loadAppointementTypes();
        });
    }
}
