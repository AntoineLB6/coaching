import { StripeProductType, Subscription } from '../../types/stripe.types';
import { ResourceModel } from "../resource-model";
import { File } from '../file/file.model';
import { SprMongoId } from '../../types/mongo';

@ResourceModel
export class StripeProduct {
    productId!: string;
    productName!: string;
    priceId!: string;
    amount!: number;
    currency!: string;
    interval!: string;
    type!: StripeProductType;
    subscriptionType?: Subscription;
    credits?: number;
    picture?: SprMongoId | File;
}