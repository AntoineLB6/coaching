import { SprRequest } from '@backend-shared/types/express.types';
import { Body, Controller, Get, Post, Query, Req, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiQuery, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { getId } from '@shared/lib/get-id';
import { SprMongoId } from '@shared/types/mongo';
import { StripeProductType } from '@shared/types/stripe.types';
import { BillingPortalBodySchema, StripeCheckoutBodySchema } from '../../swagger-dto';
import { StripePortalService } from '../services/stripe-portal.service';
import { StripeProductService } from '../services/stripe-product.service';
import { StripeUserService } from '../services/stripe-user.service';
import { StripeService } from '../services/stripe.service';

@ApiTags('Stripe')
@ApiBearerAuth('access-token')
@Controller('stripe')
export class StripeController {
    constructor(
        private readonly stripeService: StripeService,
        private readonly stripePortalService: StripePortalService,
        private readonly stripeUserService: StripeUserService,
        private readonly stripeProductService: StripeProductService
    ) {}

    @Get('session')
    @ApiOperation({ summary: 'Récupérer une session Stripe par ID' })
    @ApiQuery({ name: 'id', description: 'ID de la session Stripe' })
    @ApiOkResponse({ description: 'Session Stripe' })
    async getSession(@Query('id') id: string) {
        return this.stripeService.getSession(id);
    }

    @Post('checkout')
    @ApiOperation({ summary: 'Créer une session checkout Stripe' })
    @ApiBody({ type: StripeCheckoutBodySchema })
    @ApiOkResponse({ description: 'URL de la session', schema: { type: 'object', properties: { url: { type: 'string' } } } })
    @ApiUnauthorizedResponse({ description: 'Utilisateur non authentifié' })
    async createCheckout(@Body() body: { stripeProduct: SprMongoId }, @Req() req: SprRequest) {
        if (!req.user) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }
        const userId = getId(req.user);
        const stripeUser = await this.stripeUserService.getByUserId(userId);
        if (!stripeUser) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }

        const stripeProduct = await this.stripeProductService.getProduct(body.stripeProduct);
        const mode = stripeProduct.type === StripeProductType.PACK ? 'payment' : 'subscription';
        const successUrl = stripeProduct.type === StripeProductType.PACK 
            ? 'http://localhost:4200/pack-success' 
            : 'http://localhost:4200/subscription-success';
        const cancelUrl = 'http://localhost:4200/prices';
        
        const session = await this.stripeService.createCheckoutSession(stripeUser.customerId, stripeProduct.priceId, successUrl, cancelUrl, mode);
        return { url: session.url };
    }

    @Post('billing-portal')
    @ApiOperation({ summary: 'Ouvrir le portail de facturation Stripe' })
    @ApiBody({ type: BillingPortalBodySchema })
    @ApiOkResponse({ description: 'URL du portail', schema: { type: 'object', properties: { url: { type: 'string' } } } })
    @ApiUnauthorizedResponse({ description: 'Utilisateur non authentifié' })
    async billingPortal(@Body() body: { return_url?: string }, @Req() req: SprRequest) {
        if (!req.user) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }
        const userId = getId(req.user);
        const stripeUser = await this.stripeUserService.getByUserId(userId);
        if (!stripeUser) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }
        const url = await this.stripePortalService.createBillingPortal(stripeUser.customerId, body?.return_url);
        return { url };
    }
}
