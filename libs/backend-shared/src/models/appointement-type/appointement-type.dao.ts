import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AppointementType as AppointementTypeDomain } from '@shared/models/appointement-type/appointement-type.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { AppointementType, AppointementTypeDocument } from './appointement-type.model';

@Injectable()
export class AppointementTypeDao extends GenericDao<AppointementTypeDocument, AppointementTypeDomain> {
    constructor(
        @InjectModel(AppointementType.name)
        private readonly appointementTypeModel: Model<AppointementTypeDocument>
    ) {
        super(appointementTypeModel, AppointementTypeDomain);
    }
}
