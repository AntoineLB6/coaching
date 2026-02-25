import { BadRequestException, CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeWebhookGuard implements CanActivate {
    constructor(@Inject('STRIPE_CLIENT') private readonly stripe: Stripe, private readonly configService: ConfigService) {}

    canActivate(context: ExecutionContext): boolean {
        const req = context.switchToHttp().getRequest();
        const signature = req.headers['stripe-signature'] as string;
        const endpointSecret = this.configService.get<string>('stripe.webhookSecret');
        if (!endpointSecret) {
            throw new Error('stripe.webhookSecret environment variable is not defined');
        }

        try {
            req.stripeEvent = this.stripe.webhooks.constructEvent(req.body, signature, endpointSecret);
            return true;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            throw new BadRequestException(`Webhook signature verification failed: ${errorMessage}`);
        }
    }
}
