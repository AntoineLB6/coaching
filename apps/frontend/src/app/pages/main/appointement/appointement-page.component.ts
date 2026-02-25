import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AppointementParticipantAPI } from '@frontend-shared/lib/common/api/appointement-participant.api';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { NotificationService } from '@frontend-shared/lib/common/services/notification.service';
import { getId } from '@shared/lib/get-id';
import { Appointement } from '@shared/models/appointement/appointement.model';
import { AppointementType } from '@shared/models/appointement-type/appointement-type.model';
import { Coach } from '@shared/models/coach/coach.model';
import { SprMongoId } from '@shared/types/mongo';
import { addWeeks, endOfWeek, format, isPast, isSameDay, startOfWeek, subWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { firstValueFrom } from 'rxjs';
import { ConfirmBookModalComponent } from '../../../../library/widgets/appointements/confirm-book-modal/confirm-book-modal.component';
import type { AppointementWithParticipants } from '../../../../library/widgets/appointements/confirm-book-modal/confirm-book-modal.data';

interface WeekDay {
    date: Date;
    name: string;
    number: string;
}


@Component({
    selector: 'spr-appointement-page',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterLink,
        NzIconModule,
        NzSelectModule,
        NzModalModule
    ],
    templateUrl: './appointement-page.component.html',
    styleUrls: ['./appointement-page.component.less'],
})
export default class AppointementPageComponent implements OnInit {
    public user = inject(AuthService).user;
    public readonly authService = inject(AuthService);
    
    public selectedDate: Date = new Date();
    public weekStart: Date = startOfWeek(new Date(), { weekStartsOn: 1 });
    public weekDays: WeekDay[] = [];
    public appointements: Appointement[] = [];
    public filteredAppointements: AppointementWithParticipants[] = [];
    public participants: Map<SprMongoId, number> = new Map();
    public userParticipations: Set<SprMongoId> = new Set();
    public getId = getId;
    
    public searchQuery = '';
    public loading = false;
    public bookingLoading: SprMongoId | null = null;

    // Filtres
    public coaches: Coach[] = [];
    public appointementTypes: AppointementType[] = [];
    public selectedActivityTypeId: SprMongoId | null = null;
    public selectedCoachId: SprMongoId | null = null;
    
    private readonly appointementCrud = injectCrud(Appointement);
    private readonly coachCrud = injectCrud(Coach);
    private readonly appointementTypeCrud = injectCrud(AppointementType);
    private readonly participantApi = inject(AppointementParticipantAPI);
    private readonly notificationService = inject(NotificationService);
    private readonly modalService = inject(NzModalService);

    ngOnInit(): void {
        this.updateWeekDays();
        this.loadCoaches();
        this.loadAppointementTypes();
        this.loadAppointements();
        this.loadUserParticipations();
    }

    loadCoaches(): void {
        this.coachCrud.get('public/coach').subscribe((coaches) => {
            this.coaches = coaches;
        });
    }

    loadAppointementTypes(): void {
        this.appointementTypeCrud.get('public/appointement-type').subscribe((types) => {
            this.appointementTypes = types;
        });
    }

    updateWeekDays(): void {
        const days: WeekDay[] = [];
        const dayNames = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(this.weekStart);
            date.setDate(this.weekStart.getDate() + i);
            days.push({
                date,
                name: dayNames[i],
                number: format(date, 'd'),
            });
        }
        this.weekDays = days;
    }

    previousWeek(): void {
        this.weekStart = subWeeks(this.weekStart, 1);
        this.updateWeekDays();
        // Sélectionner le premier jour de la nouvelle semaine si le jour actuel n'est plus dans la semaine
        const weekEnd = endOfWeek(this.weekStart, { weekStartsOn: 1 });
        if (this.selectedDate < this.weekStart || this.selectedDate > weekEnd) {
            this.selectedDate = new Date(this.weekStart);
        }
        this.loadAppointements();
    }

    nextWeek(): void {
        this.weekStart = addWeeks(this.weekStart, 1);
        this.updateWeekDays();
        // Sélectionner le premier jour de la nouvelle semaine si le jour actuel n'est plus dans la semaine
        const weekEnd = endOfWeek(this.weekStart, { weekStartsOn: 1 });
        if (this.selectedDate < this.weekStart || this.selectedDate > weekEnd) {
            this.selectedDate = new Date(this.weekStart);
        }
        this.loadAppointements();
    }

    getWeekLabel(): string {
        const start = format(this.weekStart, 'EEE d/MM', { locale: fr });
        const end = format(endOfWeek(this.weekStart, { weekStartsOn: 1 }), 'EEE d/MM', { locale: fr });
        return `${start.charAt(0).toUpperCase() + start.slice(1)} - ${end.charAt(0).toUpperCase() + end.slice(1)}`;
    }

    selectDay(date: Date): void {
        this.selectedDate = date;
        this.loadAppointements();
    }

    isSelectedDay(date: Date): boolean {
        return isSameDay(date, this.selectedDate);
    }

    getSelectedDayLabel(): string {
        return format(this.selectedDate, 'EEE. d MMMM', { locale: fr }).replace(/^\w/, (c) => c.toUpperCase());
    }

    async loadAppointements(): Promise<void> {
        this.loading = true;
        try {
            const dateStr = format(this.selectedDate, 'yyyy-MM-dd');
            // Récupérer les rendez-vous pour la date sélectionnée
            const allAppointements = await firstValueFrom(
                this.appointementCrud.get(`public/appointement?date=${dateStr}`)
            );
            this.appointements = allAppointements;

            // Charger les participants pour chaque rendez-vous
            await this.loadParticipants();
            this.applyFilters();
        } catch (error) {
            console.error('Erreur lors du chargement des rendez-vous:', error);
            this.appointements = [];
        } finally {
            this.loading = false;
        }
    }

    async loadParticipants(): Promise<void> {
        for (const apt of this.appointements) {
            try {
                const participants = await firstValueFrom(
                    this.participantApi.getByAppointementPublic(getId(apt))
                );
                this.participants.set(getId(apt), participants.length);
            } catch (error) {
                this.participants.set(getId(apt), 0);
            }
        }
    }

    async loadUserParticipations(): Promise<void> {
        if (!this.authService.isAuthenticated()) return;
        
        try {
            const participations = await firstValueFrom(this.participantApi.getUserParticipations());
            this.userParticipations = new Set(participations.map(p => getId(p.appointement)));
        } catch (error) {
            console.error('Erreur lors du chargement des participations:', error);
        }
    }

    applyFilters(): void {
        let filtered = [...this.appointements] as AppointementWithParticipants[];
        
        // Filtre de recherche
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter((apt) =>
                this.getTypeName(apt.type).toLowerCase().includes(query) ||
                this.getCoachName(apt.coach).toLowerCase().includes(query)
            );
        }

        // Filtre par type d'activité
        if (this.selectedActivityTypeId) {
            filtered = filtered.filter((apt) => getId(apt.type) === this.selectedActivityTypeId);
        }

        // Filtre par coach
        if (this.selectedCoachId) {
            filtered = filtered.filter((apt) => {
                const coachId = typeof apt.coach === 'object' ? getId(apt.coach) : apt.coach;
                return coachId === this.selectedCoachId;
            });
        }

        // Ajouter les métadonnées
        filtered = filtered.map((apt) => ({
            ...apt,
            participantCount: this.participants.get(getId(apt)) ?? 0,
            userParticipating: this.userParticipations.has(getId(apt)),
        }));

        // Trier par heure de début
        filtered.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

        this.filteredAppointements = filtered;
    }

    clearFilters(): void {
        this.selectedActivityTypeId = null;
        this.selectedCoachId = null;
        this.searchQuery = '';
        this.applyFilters();
    }

    hasActiveFilters(): boolean {
        return this.selectedActivityTypeId !== null || this.selectedCoachId !== null || this.searchQuery.trim() !== '';
    }

    getTypeName(type: AppointementType | SprMongoId): string {
        if (typeof type === 'object' && type !== null && 'name' in type) {
            return (type as AppointementType).name;
        }
        const found = this.appointementTypes.find((t) => getId(t) === type);
        return found?.name ?? 'Activité';
    }

    formatTime(date: Date | string): string {
        return format(new Date(date), 'HH:mm');
    }

    formatDuration(minutes: number): string {
        return `${minutes} MIN`;
    }

    getParticipantCount(appointementId: SprMongoId): number {
        return this.participants.get(appointementId) ?? 0;
    }

    getCoachName(coach: Coach | SprMongoId): string {
        if (typeof coach === 'object' && coach !== null && 'firstName' in coach) {
            return `${coach.firstName} ${coach.lastName}`.toUpperCase();
        }
        // Si c'est juste un ID, chercher dans la liste des coaches
        const foundCoach = this.coaches.find(c => getId(c) === coach);
        if (foundCoach) {
            return `${foundCoach.firstName} ${foundCoach.lastName}`.toUpperCase();
        }
        return 'INSTRUCTEUR';
    }

    isPast(date: Date | string): boolean {
        return isPast(new Date(date));
    }

    isFull(appointementId: SprMongoId): boolean {
        const apt = this.appointements.find(a => getId(a) === getId(appointementId));
        if (!apt) return false;
        const count = this.participants.get(appointementId) ?? 0;
        return count >= apt.nbParticipants;
    }

    isUserParticipating(appointementId: SprMongoId): boolean {
        return this.userParticipations.has(appointementId);
    }

    openConfirmBookModal(appointement: AppointementWithParticipants): void {
        const id = getId(appointement);
        const start = new Date(appointement.startDate);
        const dateLabel = format(start, 'EEEE d MMMM', { locale: fr }).replace(/^\w/, (c) => c.toUpperCase());
        const timeRange = `${this.formatTime(appointement.startDate)} - ${this.formatTime(appointement.endDate)}`;

        this.modalService.create({
            nzTitle: '',
            nzClosable: true,
            nzMaskClosable: true,
            nzFooter: null,
            nzContent: ConfirmBookModalComponent,
            nzWrapClassName: 'confirm-book-modal-wrap',
            nzData: {
                appointement,
                typeLabel: this.getTypeName(appointement.type),
                timeRange,
                coachName: this.getCoachName(appointement.coach),
                dateLabel,
                onConfirm: () => this.bookAppointement(id),
            },
        });
    }

    async bookAppointement(appointementId: SprMongoId): Promise<void> {
        if (!this.authService.isAuthenticated() || !this.user) {
            return;
        }

        if ((this.user.stripeUser?.remainingCredits ?? 0) <= 0) {
            return;
        }

        this.bookingLoading = appointementId;
        try {
            await firstValueFrom(this.participantApi.participate(appointementId));
            // Recharger les données
            await Promise.all([
                this.loadUserParticipations(),
                this.loadParticipants(),
            ]);
            this.applyFilters();
            
            // Recharger l'utilisateur pour mettre à jour les crédits
            this.authService.refreshUser().subscribe((u) => {
                this.user = u;
            });

            this.notificationService.success('Rendez-vous réservé avec succès');
        } catch (error: unknown) {
            const err = error as { error?: { message?: string }; message?: string };
            const message = err?.error?.message || err?.message || 'Erreur lors de la réservation';
            console.error('Erreur lors de la réservation:', message);
            // TODO: Afficher un message d'erreur à l'utilisateur
        } finally {
            this.bookingLoading = null;
        }
    }
}
