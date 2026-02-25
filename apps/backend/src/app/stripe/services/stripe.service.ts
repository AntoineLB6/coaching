import { StripeProductDao } from '@backend-shared/models/stripe/stripe-product.dao';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
    constructor(@Inject('STRIPE_CLIENT') private readonly stripe: Stripe, private readonly stripeProductDao: StripeProductDao, private readonly configService: ConfigService) {}


    async createCheckoutSession(
        customerId: string, 
        priceId: string, 
        successUrl: string, 
        cancelUrl: string, 
        mode: 'subscription' | 'payment' = 'subscription',
        metadata?: Record<string, string>
    ) {
        return await this.stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode,
            customer: customerId,
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            success_url: successUrl,
            cancel_url: cancelUrl,
            // Stocker le priceId dans les metadata pour le récupérer dans le webhook
            metadata: {
                priceId,
                ...metadata,
            },
        });
    }

    async getSession(sessionId: string) {
        return this.stripe.checkout.sessions.retrieve(sessionId);
    }

    async getSessionLineItems(sessionId: string) {
        return this.stripe.checkout.sessions.listLineItems(sessionId);
    }

    getStripePriceIdBySubscription(subscription?: Stripe.Subscription): string | null {
        if (!subscription?.items?.data?.length) return null;
        return subscription.items.data[0].price.id;
    }
}
