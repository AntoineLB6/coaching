import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Coach as CoachDomain } from '@shared/models/coach/coach.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { Coach, CoachDocument } from './coach.model';

@Injectable()
export class CoachDao extends GenericDao<CoachDocument, CoachDomain> {
    constructor(
        @InjectModel(Coach.name)
        private readonly coachModel: Model<CoachDocument>
    ) {
        super(coachModel, CoachDomain);
    }
}
