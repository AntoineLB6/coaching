import { Inject, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeProductDao } from '@backend-shared/models/stripe/stripe-product.dao';
import { getId } from '@shared/lib/get-id';
import { StripeProductType, Subscription } from '@shared/types/stripe.types';
import { ConfigService } from '@nestjs/config';
import { StripeProduct } from '@shared/models/stripe/stripe-product.model';

@Injectable()
export class StripeSyncService {
    constructor(@Inject('STRIPE_CLIENT') private readonly stripe: Stripe, private readonly stripeProductDao: StripeProductDao, private readonly configService: ConfigService) {}

    async syncProducts() {
        const prices = await this.stripe.prices.list({
            expand: ['data.product'],
            limit: 100,
        });

        const activeProducts = prices.data.filter((price) => price?.active === true && (price.product as Stripe.Product).active === true);
        const formattedPrices: Partial<StripeProduct>[] = activeProducts.map((price) => ({
            productId: (price.product as Stripe.Product).id,
            productName: (price.product as Stripe.Product).name,
            priceId: price.id,
            amount: (price.unit_amount ?? 0) / 100,
            currency: price.currency,
            interval: price.recurring?.interval ?? '',
            ...this.getStripeProductMetadata(price),
        }));

		for (const prod of formattedPrices) {
			const stripeProduct = await this.stripeProductDao.getOne({ priceId: prod.priceId });

			if (stripeProduct) {
                delete prod.productName;
                await this.stripeProductDao.update(getId(stripeProduct), prod);
            } else {
                await this.stripeProductDao.create(prod);
            }
		}

        return formattedPrices;
    }

    private getStripeProductMetadata(price: Stripe.Price): { type: StripeProductType, credits?: number, subscriptionType?: Subscription } {
        const priceIdConfig = this.configService.get<Record<string, { type: Subscription, credits: number }>>('stripe.priceIdConfig');
        if (priceIdConfig && Object.keys(priceIdConfig).includes(price.id)) {
            return {
                type: StripeProductType.SUBSCRIPTION,
                credits: priceIdConfig[price.id].credits,
                subscriptionType: priceIdConfig[price.id].type,
            };
        }

        const packConfig = this.configService.get<Record<string, { credits: number }>>('stripe.packConfig');
        if (packConfig && Object.keys(packConfig).includes(price.id)) {
            return {
                type: StripeProductType.PACK,
                credits: packConfig[price.id].credits,
            };
        }

        if (price.recurring) return { type: StripeProductType.RECURRING };
        return { type: StripeProductType.ONE_TIME };
    }
}
