import { StripeUserDao } from '@backend-shared/models/stripe/stripe-user.dao';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { getId } from '@shared/lib/get-id';
import { SprMongoId } from '@shared/types/mongo';
import { Subscription } from '@shared/types/stripe.types';
import Stripe from 'stripe';
import { StripeService } from './stripe.service';
import { toObjectId } from '@shared/lib/to-object-id';
import { StripeProductService } from './stripe-product.service';

@Injectable()
export class StripeUserService {
    constructor(@Inject('STRIPE_CLIENT') private readonly stripe: Stripe, private readonly stripeUserDao: StripeUserDao, private readonly stripeService: StripeService, private readonly stripeProductService: StripeProductService) {}

    async getByUserId(userId: SprMongoId, options?: { queryProfile?: string }) {
        return this.stripeUserDao.getOne({ user: userId }, options);
    }

    async getByUserIds(userIds: SprMongoId[], options?: { select?: string }) {
        if (!userIds?.length) return [];
        const ids = userIds.map(id => toObjectId(id)).filter(Boolean);
        return this.stripeUserDao.getAll(
            { user: { $in: ids } },
            { select: options?.select ?? 'user type remainingCredits' }
        );
    }

    async getByCustomerId(customerId: string) {
        return this.stripeUserDao.getOne({ customerId });
    }

    async createStripeUser(email: string, userId: SprMongoId) {
        const customer = await this._createCustomer(email);
        return await this.stripeUserDao.create({
            user: toObjectId(userId),
            customerId: customer.id,
            isActive: false,
            type: Subscription.BASIC,
        });
    }

    async updateSubscription(stripeUserId: SprMongoId, subscription?: Stripe.Subscription) {
        const subscriptionPriceId = this.stripeService.getStripePriceIdBySubscription(subscription);
        if (!subscriptionPriceId) throw new Error('Subscription price id not found');
        const subscriptionProduct = await this.stripeProductService.getSubscriptionProductByPriceId(subscriptionPriceId);
        if (!subscriptionProduct) throw new Error('Subscription product not found');
        return this.stripeUserDao.update(getId(stripeUserId), { type: subscriptionProduct.subscriptionType ?? Subscription.BASIC, product: getId(subscriptionProduct) });
    }

    async removeSubscription(stripeUserId: SprMongoId) {
        return this.stripeUserDao.update(getId(stripeUserId), { product: null, type: Subscription.BASIC });
    }

    async updateActivation(stripeUserId: SprMongoId, isActive: boolean) {
        return this.stripeUserDao.update(getId(stripeUserId), { isActive });
    }

    /**
     * Met à jour le type d'abonnement et/ou ajoute des crédits pour un utilisateur (admin).
     */
    async updateByUserId(
        userId: SprMongoId,
        payload: { type?: Subscription; addCredits?: number },
    ) {
        const stripeUser = await this.stripeUserDao.getOne({ user: userId });
        if (!stripeUser) throw new NotFoundException('Aucun compte Stripe pour cet utilisateur.');
        const stripeUserId = getId(stripeUser);
        const update: Record<string, unknown> = {};
        if (payload.type != null) update.type = payload.type;
        if (payload.addCredits != null && payload.addCredits > 0) {
            update.$inc = { remainingCredits: payload.addCredits };
        }
        return this.stripeUserDao.update(stripeUserId, update as any);
    }

    private async _createCustomer(email: string) {
        return await this.stripe.customers.create({
            email,
        });
    }
}
