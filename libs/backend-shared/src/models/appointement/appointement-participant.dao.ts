import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { toObjectId } from '@shared/lib/to-object-id';
import { AppointementParticipant as AppointementParticipantDomain } from '@shared/models/appointement/appointement-participant.model';
import { SprMongoId } from '@shared/types/mongo';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { AppointementParticipant, AppointementParticipantDocument } from './appointement-participant.model';

@Injectable()
export class AppointementParticipantDao extends GenericDao<AppointementParticipantDocument, AppointementParticipantDomain> {
    constructor(
        @InjectModel(AppointementParticipant.name)
        private readonly appointementParticipantModel: Model<AppointementParticipantDocument>,
    ) {
        super(appointementParticipantModel, AppointementParticipantDomain);
    }

    async participate(appointementId: SprMongoId, userId: SprMongoId): Promise<AppointementParticipantDomain> {
        return await this.create({
            appointement: toObjectId(appointementId),
            user: toObjectId(userId),
            status: 'confirmed',
        });
    }

    /** Nombre de participants avec status confirmed (ou sans status) pour un créneau. */
    async countConfirmedByAppointement(appointementId: SprMongoId): Promise<number> {
        const count = await this.appointementParticipantModel.countDocuments({
            appointement: toObjectId(appointementId),
            $or: [{ status: 'confirmed' }, { status: { $exists: false } }],
        });
        return count;
    }
}
