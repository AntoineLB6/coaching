import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { StripeUser as StripeUserDomain } from '@shared/models/stripe/stripe-user.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { QueryProfiles } from '../query-profile.interface';
import { StripeUser, StripeUserDocument } from './stripe-user.model';

@Injectable()
export class StripeUserDao extends GenericDao<StripeUserDocument, StripeUserDomain> {
    constructor(
        @InjectModel(StripeUser.name)
        private readonly stripeUserModel: Model<StripeUserDocument>
    ) {
        super(stripeUserModel, StripeUserDomain);
    }

    override queryProfiles: QueryProfiles = {
        minimal: {
            select: 'isActive type remainingCredits creditsUsed',
        },
        withUser: {
            select: 'isActive type customerId product',
            populate: [{ path: 'user', select: 'id email firstName lastName' }],
        },
        full: {
            populate: [{ path: 'user', select: 'id email firstName lastName role' }],
        },
    };
}
