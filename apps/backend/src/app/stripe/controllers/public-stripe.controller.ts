import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../lib/decorators/public.decorator';
import { StripeProductService } from '../services/stripe-product.service';

@ApiTags('Stripe Public')
@Public()
@Controller('public/stripe')
export class PublicStripeController {
    constructor(
        private readonly stripeProductService: StripeProductService
    ) {}
    
    @Get('subscription')
    @ApiOperation({ summary: 'Liste des produits abonnement (catalogue public)' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async listSubscriptionProducts() {
        return this.stripeProductService.listSubscriptionProducts();
    }
    
    @Get('pack')
    @ApiOperation({ summary: 'Liste des packs (catalogue public)' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async listPackProducts() {
        return this.stripeProductService.listPackProducts();
    }

    @Get('shop')
    @ApiOperation({ summary: 'Liste des produits shop (catalogue public)' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async listShopProducts() {
        return this.stripeProductService.listShopProducts();
    }
}
