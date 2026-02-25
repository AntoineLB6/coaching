import { StripeProductDao } from '@backend-shared/models/stripe/stripe-product.dao';
import { StripeProduct, StripeProductSchema } from '@backend-shared/models/stripe/stripe-product.model';
import { StripeUserDao } from '@backend-shared/models/stripe/stripe-user.dao';
import { StripeUser, StripeUserSchema } from '@backend-shared/models/stripe/stripe-user.model';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Stripe } from 'stripe';
import { AdminStripeController } from './controllers/admin-stripe.controller';
import { PublicStripeController } from './controllers/public-stripe.controller';
import { StripeController } from './controllers/stripe.controller';
import { StripeWebhookController } from './controllers/webhook-stripe.controller';
import { StripePortalService } from './services/stripe-portal.service';
import { StripeSyncService } from './services/stripe-sync.service';
import { StripeUserCreditService } from './services/stripe-user-credit.service';
import { StripeUserService } from './services/stripe-user.service';
import { StripeService } from './services/stripe.service';
import { StripeProductService } from './services/stripe-product.service';
import { FileModule } from '../file/file.module';

@Module({
    imports: [
        ConfigModule,
        FileModule,
        MongooseModule.forFeature([{ name: StripeProduct.name, schema: StripeProductSchema }]),
        MongooseModule.forFeature([{ name: StripeUser.name, schema: StripeUserSchema }]),
    ],
    controllers: [AdminStripeController, StripeController, PublicStripeController, StripeWebhookController],
    providers: [
        StripeService,
        StripeSyncService,
        StripePortalService,
        StripeUserService,
        StripeUserDao,
        StripeProductDao,
        StripeProductService,
        StripeUserCreditService,
        {
            provide: 'STRIPE_CLIENT',
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                const secretKey = config.get<string>('stripe.secretKey');
                if (!secretKey) {
                    throw new Error('stripe.secretKey is not defined in environment variables');
                }
                return new Stripe(secretKey, {
                    apiVersion: '2025-08-27.basil',
                });
            },
        },
    ],
    exports: ['STRIPE_CLIENT', StripeService, StripeSyncService, StripePortalService, StripeUserService, StripeUserDao],
})
export class StripeModule {}
