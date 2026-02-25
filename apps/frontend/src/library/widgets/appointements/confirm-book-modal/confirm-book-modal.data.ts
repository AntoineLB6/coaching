import { Appointement } from '@shared/models/appointement/appointement.model';

export interface AppointementWithParticipants extends Appointement {
    participantCount?: number;
    userParticipating?: boolean;
}

export interface ConfirmBookModalData {
    appointement: AppointementWithParticipants;
    typeLabel: string;
    timeRange: string;
    coachName: string;
    dateLabel: string;
    onConfirm: () => void;
}
