import { Inject, Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripePortalService {
    constructor(@Inject('STRIPE_CLIENT') private readonly stripe: Stripe) {}

    async createBillingPortal(customerId: string, returnUrl?: string) {
        const session = await this.stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: returnUrl ?? 'http://localhost:4200/user/profile',
        });
        return session.url;
    }
}
