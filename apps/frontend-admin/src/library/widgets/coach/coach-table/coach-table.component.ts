import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { getId } from '@shared/lib/get-id';
import { Coach } from '@shared/models/coach/coach.model';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzTableModule } from 'ng-zorro-antd/table';

@Component({
    selector: 'spr-coach-table',
    standalone: true,
    templateUrl: './coach-table.component.html',
    styleUrls: ['./coach-table.component.less'],
    imports: [CommonModule, NzTableModule, NzButtonModule, NzPopconfirmModule],
})
export class CoachTableComponent implements OnInit {
    public coaches: Coach[] = [];

    @Output() editCoach = new EventEmitter<Coach>();

    private readonly crud = injectCrud(Coach);

    ngOnInit() {
        this.loadCoaches();
    }

    loadCoaches() {
        this.crud.get('admin/coach').subscribe((data: Coach[]) => {
            this.coaches = data;
        });
    }

    onEdit(coach: Coach) {
        this.editCoach.emit(coach);
    }

    onDelete(coach: Coach) {
        this.crud.delete(`admin/coach/${getId(coach)}`).subscribe(() => {
            this.loadCoaches();
        });
    }
}
