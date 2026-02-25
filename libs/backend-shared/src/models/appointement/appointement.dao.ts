import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Appointement as AppointementDomain } from '@shared/models/appointement/appointement.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { QueryProfiles } from '../query-profile.interface';
import { Appointement, AppointementDocument } from './appointement.model';

@Injectable()
export class AppointementDao extends GenericDao<AppointementDocument, AppointementDomain> {
    override queryProfiles: QueryProfiles = {
        withCoach: {
            populate: [
                { path: 'coach', select: 'firstName lastName' },
                { path: 'type', select: 'name' },
            ],
        },
    };

    constructor(
        @InjectModel(Appointement.name)
        private readonly appointementModel: Model<AppointementDocument>
    ) {
        super(appointementModel, AppointementDomain);
    }
}
