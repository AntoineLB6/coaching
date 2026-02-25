import { Controller, Post, Body, Get, Query, Req, UnauthorizedException, Param, Patch, UseInterceptors, UploadedFile, UseFilters } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { SprMongoId } from '@shared/types/mongo';
import { SprRequest } from '@backend-shared/types/express.types';
import { getId } from '@shared/lib/get-id';
import { StripeProductType } from '@shared/types/stripe.types';
import { StripeCheckoutBodySchema } from '../../swagger-dto';
import { DynamicFileInterceptor } from '../../file/interceptors/dynamic-file.interceptor';
import { CleanupFileOnErrorFilter } from '../../file/exception-filters/cleanup-file-on-error.filter';
import { StripeService } from '../services/stripe.service';
import { StripeSyncService } from '../services/stripe-sync.service';
import { StripePortalService } from '../services/stripe-portal.service';
import { StripeUserService } from '../services/stripe-user.service';
import { StripeProductService } from '../services/stripe-product.service';
import { UpdateStripeUserAdminDto, updateStripeUserAdminSchemaZod } from '../dto/update-stripe-user-admin.dto';
import { ZodValidationPipe } from '../../../lib/pipes/zod/zod-validation.pipe';

@ApiTags('Stripe Admin')
@ApiBearerAuth('access-token')
@Controller('admin/stripe')
export class AdminStripeController {
    constructor(
        private readonly stripeService: StripeService,
        private readonly stripeSyncService: StripeSyncService,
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

    @Get('products/pack')
    @ApiOperation({ summary: 'Liste des produits type pack' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async getPackProducts() {
        return this.stripeProductService.getProductsByType(StripeProductType.PACK);
    }

    @Get('products/subscription')
    @ApiOperation({ summary: 'Liste des produits type abonnement' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async getSubscriptionProducts() {
        return this.stripeProductService.getProductsByType(StripeProductType.SUBSCRIPTION);
    }

    @Get('products/one-time')
    @ApiOperation({ summary: 'Liste des produits one-time' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async getOneTimeProducts() {
        return this.stripeProductService.getProductsByType(StripeProductType.ONE_TIME);
    }

    @Get('products/recurring')
    @ApiOperation({ summary: 'Liste des produits récurrents' })
    @ApiOkResponse({ description: 'Liste des produits' })
    async getRecurringProducts() {
        return this.stripeProductService.getProductsByType(StripeProductType.RECURRING);
    }

    @Patch('products/:id')
    @ApiOperation({ summary: 'Modifier un produit Stripe (nom + image optionnelle)' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du produit' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({ schema: { type: 'object', properties: { productName: { type: 'string' }, picture: { type: 'string', format: 'binary' } } } })
    @ApiOkResponse({ description: 'Produit mis à jour' })
    @UseInterceptors(DynamicFileInterceptor('picture', 'image'))
    @UseFilters(CleanupFileOnErrorFilter)
    async updateProduct(
        @Param('id') id: SprMongoId,
        @Body() body: { productName?: string },
        @UploadedFile() file?: Express.Multer.File
    ) {
        return this.stripeProductService.updateProduct(id, { productName: body.productName }, file);
    }

    @Post('checkout')
    @ApiOperation({ summary: 'Créer une session checkout (admin)' })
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
        const session = await this.stripeService.createCheckoutSession(stripeUser.customerId, stripeProduct.priceId, 'http://localhost:4300/product', 'http://localhost:4300/product');
        return { url: session.url };
    }

    @Post('sync')
    @ApiOperation({ summary: 'Synchroniser les produits depuis Stripe' })
    @ApiOkResponse({ description: 'Résultat de la synchronisation' })
    async syncProducts() {
        return this.stripeSyncService.syncProducts();
    }

    @Post('billing-portal')
    @ApiOperation({ summary: 'Ouvrir le portail de facturation (admin)' })
    @ApiOkResponse({ description: 'URL du portail', schema: { type: 'object', properties: { url: { type: 'string' } } } })
    @ApiUnauthorizedResponse({ description: 'Utilisateur non authentifié' })
    async billingPortal(@Req() req: SprRequest) {
        if (!req.user) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }
        const userId = getId(req.user);
        const stripeUser = await this.stripeUserService.getByUserId(userId);
        if (!stripeUser) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }
        const url = await this.stripePortalService.createBillingPortal(stripeUser.customerId);
        return { url };
    }

    @Patch('user/:userId')
    @ApiOperation({ summary: 'Modifier abonnement et/ou crédits d\'un utilisateur (admin)' })
    @ApiParam({ name: 'userId', description: 'ID MongoDB de l\'utilisateur' })
    @ApiBody({ description: 'type (abonnement) et/ou addCredits (nombre de crédits à ajouter)' })
    @ApiOkResponse({ description: 'StripeUser mis à jour' })
    async patchUserStripe(
        @Param('userId') userId: SprMongoId,
        @Body(new ZodValidationPipe(updateStripeUserAdminSchemaZod)) body: UpdateStripeUserAdminDto,
    ) {
        return this.stripeUserService.updateByUserId(getId(userId), body);
    }
}
