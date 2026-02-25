import { Type } from 'class-transformer';
import { SprMongoId } from '../../types/mongo';
import { AppointementType } from '../appointement-type/appointement-type.model';
import { Coach } from '../coach/coach.model';
import { ResourceModel } from '../resource-model';

export enum AppointementStatus {
    Active = 'active',
    Cancelled = 'cancelled',
}

@ResourceModel
export class Appointement {
    @Type(() => Date)
    startDate!: Date;

    @Type(() => Date)
    endDate!: Date;

    nbParticipants!: number;

    @Type(() => AppointementType)
    type!: AppointementType | SprMongoId;

    @Type(() => Coach)
    coach!: Coach | SprMongoId;

    googleEventId?: string;

    status!: AppointementStatus;
}
