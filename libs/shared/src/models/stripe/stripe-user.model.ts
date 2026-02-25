import { Type } from 'class-transformer';
import { Subscription } from '../../types/stripe.types';
import { ResourceModel } from '../resource-model';
import { User } from '../user/user.model';
import { StripeProduct } from './stripe-product.model';

@ResourceModel
export class StripeUser {
    @Type(() => User)
    user!: User;
    customerId!: string;
    isActive!: boolean;
    type!: Subscription;
    product!: StripeProduct;
    remainingCredits!: number;
    creditsUsed!: number;
}
