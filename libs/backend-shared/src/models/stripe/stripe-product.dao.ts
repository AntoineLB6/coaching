import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { StripeProduct as StripeProductDomain } from '@shared/models/stripe/stripe-product.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { StripeProduct, StripeProductDocument } from './stripe-product.model';

@Injectable()
export class StripeProductDao extends GenericDao<StripeProductDocument, StripeProductDomain> {
    constructor(
        @InjectModel(StripeProduct.name)
        private readonly stripeProductModel: Model<StripeProductDocument>
    ) {
        super(stripeProductModel, StripeProductDomain);
    }
}
