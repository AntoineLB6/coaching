import { Controller, Logger, Post, Req, UseGuards } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { getId } from '@shared/lib/get-id';
import { Request } from 'express';
import Stripe from 'stripe';
import { Public } from '../../../lib/decorators/public.decorator';
import { StripeWebhookGuard } from '../guards/stripe-event.guard';
import { StripeUserCreditService } from '../services/stripe-user-credit.service';
import { StripeUserService } from '../services/stripe-user.service';
import { StripeService } from '../services/stripe.service';

interface StripeEventRequest extends Request {
    stripeEvent?: Stripe.Event;
}

/** Webhook Stripe : body raw, signé par Stripe. Non documenté dans Swagger (usage serveur à serveur). */
@ApiExcludeController()
@Public()
@Controller('webhook')
export class StripeWebhookController {
    private readonly logger = new Logger(StripeWebhookController.name);

    constructor(
        private readonly stripeUserService: StripeUserService,
        private readonly stripeUserCreditService: StripeUserCreditService,
        private readonly stripeService: StripeService
    ) {}

    @UseGuards(StripeWebhookGuard)
    @Post()
    async handleWebhook(@Req() req: StripeEventRequest) {
        const event = req.stripeEvent;

        if (!event) {
            throw new Error('Stripe event is not defined');
        }

        this.logger.log(`Webhook reçu: ${event.type}`);

        switch (event.type) {
            // Paiement unique réussi (packs)
            case 'checkout.session.completed': {
                await this.handleCheckoutSessionCompleted(event);
                break;
            }

            // Création d'abonnement
            case 'customer.subscription.created': {
                const stripeSubscription = event.data.object as Stripe.Subscription;
                const stripeUser = await this.stripeUserService.getByCustomerId(stripeSubscription.customer as string);
                if (stripeUser) {
                    await this.stripeUserService.updateSubscription(getId(stripeUser), stripeSubscription);
                }
                this.logger.log('📝 Abonnement créé (en attente de paiement)');
                break;
            }

            // Paiement d'abonnement réussi
            case 'invoice.payment_succeeded': {
                const stripeCustomerId = event?.data?.object?.customer as string;
                const stripeUser = await this.stripeUserService.getByCustomerId(stripeCustomerId);
                if (stripeUser) {
                    await this.stripeUserService.updateActivation(getId(stripeUser), true);
                    await this.stripeUserCreditService.addCreditsFromSubscription(getId(stripeUser));
                }
                this.logger.log('✅ Paiement d\'abonnement validé');
                break;
            }

            // Échec de paiement d'abonnement
            case 'invoice.payment_failed': {
                const stripeCustomerId = event?.data?.object?.customer as string;
                const stripeUser = await this.stripeUserService.getByCustomerId(stripeCustomerId);
                if (stripeUser) {
                    await this.stripeUserService.removeSubscription(getId(stripeUser));
                    await this.stripeUserService.updateActivation(getId(stripeUser), false);
                }
                this.logger.warn('⚠️ Échec de paiement d\'abonnement');
                break;
            }

            // Suppression d'abonnement
            case 'customer.subscription.deleted': {
                const subscription = event.data.object as Stripe.Subscription;
                const stripeCustomerId = subscription?.customer as string;
                const stripeUser = await this.stripeUserService.getByCustomerId(stripeCustomerId);
                if (stripeUser) {
                    await this.stripeUserService.removeSubscription(getId(stripeUser));
                    await this.stripeUserService.updateActivation(getId(stripeUser), false);
                }
                this.logger.log('🚫 Abonnement supprimé');
                break;
            }

            default:
                this.logger.debug(`Événement non géré: ${event.type}`);
        }

        return { received: true };
    }

    /**
     * Gère la fin d'une session de checkout (paiement unique pour les packs)
     */
    private async handleCheckoutSessionCompleted(event: Stripe.Event) {
        const session = event.data.object as Stripe.Checkout.Session;

        // Vérifier que c'est un paiement unique (pas un abonnement)
        if (session.mode !== 'payment') {
            this.logger.debug('Session de checkout ignorée (mode abonnement géré par invoice.payment_succeeded)');
            return;
        }

        const customerId = session.customer as string;
        if (!customerId) {
            this.logger.warn('Checkout session sans customer ID');
            return;
        }

        const stripeUser = await this.stripeUserService.getByCustomerId(customerId);
        if (!stripeUser) {
            this.logger.warn(`Utilisateur Stripe non trouvé pour le customer: ${customerId}`);
            return;
        }

        // Essayer d'abord de récupérer le priceId depuis les metadata
        const priceIdFromMetadata = session.metadata?.priceId;
        
        if (priceIdFromMetadata) {
            // Utiliser le priceId stocké dans les metadata
            try {
                await this.stripeUserCreditService.addPackCreditsByPriceId(getId(stripeUser), priceIdFromMetadata);
                this.logger.log(`✅ Pack acheté via metadata: ${priceIdFromMetadata} pour l'utilisateur ${getId(stripeUser)}`);
            } catch (error) {
                this.logger.error(`Erreur lors de l'ajout des crédits pour ${priceIdFromMetadata}:`, error);
            }
            return;
        }

        // Fallback: Récupérer les line items via l'API Stripe
        try {
            const lineItemsResponse = await this.stripeService.getSessionLineItems(session.id);
            const lineItems = lineItemsResponse.data;

            if (!lineItems || lineItems.length === 0) {
                this.logger.warn('Aucun line item trouvé dans la session de checkout');
                return;
            }

            for (const item of lineItems) {
                const priceId = typeof item.price === 'string' ? item.price : item.price?.id;
                if (!priceId) continue;

                const quantity = item.quantity ?? 1;

                try {
                    // Ajouter les crédits pour chaque item acheté
                    for (let i = 0; i < quantity; i++) {
                        await this.stripeUserCreditService.addPackCreditsByPriceId(getId(stripeUser), priceId);
                    }
                    this.logger.log(`✅ Pack acheté: ${quantity}x ${priceId} pour l'utilisateur ${getId(stripeUser)}`);
                } catch (error) {
                    this.logger.error(`Erreur lors de l'ajout des crédits pour ${priceId}:`, error);
                }
            }
        } catch (error) {
            this.logger.error('Erreur lors de la récupération des line items:', error);
        }
    }
}
