import { Type } from 'class-transformer';
import { ResourceModel } from '../resource-model';
import { Appointement } from './appointement.model';
import { User } from '../user/user.model';

export enum AppointementParticipantStatus {
    Confirmed = 'confirmed',
    Cancelled = 'cancelled',
}

@ResourceModel
export class AppointementParticipant {
    @Type(() => Appointement)
    appointement!: Appointement;

    @Type(() => User)
    user!: User;

    status!: AppointementParticipantStatus;
}
