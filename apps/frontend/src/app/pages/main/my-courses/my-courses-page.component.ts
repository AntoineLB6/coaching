import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppointementParticipantAPI } from '@frontend-shared/lib/common/api/appointement-participant.api';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { getId } from '@shared/lib/get-id';
import { Appointement } from '@shared/models/appointement/appointement.model';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { AppointementParticipant } from '@shared/models/appointement/appointement-participant.model';
import { Coach } from '@shared/models/coach/coach.model';
import { SprMongoId } from '@shared/types/mongo';
import { format, isFuture } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'spr-my-courses-page',
    standalone: true,
    imports: [CommonModule, RouterLink, NzIconModule],
    templateUrl: './my-courses-page.component.html',
    styleUrls: ['./my-courses-page.component.less'],
})
export default class MyCoursesPageComponent implements OnInit {
    private readonly participantApi = inject(AppointementParticipantAPI);
    private readonly coachCrud = injectCrud(Coach);
    private readonly message = inject(NzMessageService);
    readonly authService = inject(AuthService);

    participations: AppointementParticipant[] = [];
    upcomingCourses: { participation: AppointementParticipant; appointement: Appointement }[] = [];
    coaches: Coach[] = [];
    loading = true;
    cancelLoadingId: SprMongoId | null = null;

    readonly getTypeName = getTypeName;
    readonly getId = getId;

    ngOnInit(): void {
        if (!this.authService.isAuthenticated()) {
            this.loading = false;
            return;
        }
        this.loadCoaches();
        this.loadMyCourses();
    }

    loadCoaches(): void {
        this.coachCrud.get('public/coach').subscribe((list) => {
            this.coaches = list;
        });
    }

    async loadMyCourses(): Promise<void> {
        this.loading = true;
        try {
            const list = await firstValueFrom(this.participantApi.getUserParticipations());
            this.participations = list;
            this.upcomingCourses = list
                .filter((p) => p.appointement && isFuture(new Date(p.appointement.startDate)))
                .map((p) => ({ participation: p, appointement: p.appointement }))
                .sort((a, b) => new Date(a.appointement.startDate).getTime() - new Date(b.appointement.startDate).getTime());
        } catch (e) {
            console.error('Erreur chargement des cours', e);
            this.upcomingCourses = [];
        } finally {
            this.loading = false;
        }
    }

    formatTime(date: Date | string): string {
        return format(new Date(date), 'HH:mm');
    }

    formatDate(date: Date | string): string {
        return format(new Date(date), 'EEEE d MMMM', { locale: fr }).replace(/^\w/, (c) => c.toUpperCase());
    }

    getCoachName(coach: Coach | SprMongoId): string {
        if (typeof coach === 'object' && coach !== null && 'firstName' in coach) {
            return `${(coach as Coach).firstName} ${(coach as Coach).lastName}`;
        }
        const found = this.coaches.find((c) => getId(c) === coach);
        if (found) return `${found.firstName} ${found.lastName}`;
        return 'Instructeur';
    }

    cancelParticipation(participation: AppointementParticipant): void {
        const id = getId(participation);
        if (!id) return;
        this.cancelLoadingId = id;
        this.participantApi.cancel(id).subscribe({
            next: () => {
                this.message.success('Réservation annulée. Un email a été envoyé à l’équipe.');
                this.loadMyCourses();
                this.cancelLoadingId = null;
            },
            error: () => {
                this.cancelLoadingId = null;
            },
        });
    }
}

function getTypeName(type: AppointementType | { name?: string } | unknown): string {
    if (typeof type === 'object' && type !== null && 'name' in type) {
        return (type as { name: string }).name;
    }
    return 'Activité';
}
