import { StripeUserDao } from '@backend-shared/models/stripe/stripe-user.dao';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { getId } from '@shared/lib/get-id';
import { StripeUser } from '@shared/models/stripe/stripe-user.model';
import { SprMongoId } from '@shared/types/mongo';
import { StripeProductService } from './stripe-product.service';

@Injectable()
export class StripeUserCreditService {
    private readonly logger = new Logger(StripeUserCreditService.name);

    constructor(private readonly stripeUserDao: StripeUserDao, private readonly stripeProductService: StripeProductService) {}

    /**
     * Ajoute les crédits de l'abonnement au solde existant
     * Utilisé lors du renouvellement d'abonnement
     */
    async addCreditsFromSubscription(stripeUserId: SprMongoId) {
        const stripeUser = await this.stripeUserDao.getById(getId(stripeUserId));
        if (!stripeUser) throw new NotFoundException('Stripe user not found');
        const creditAmount = await this.getStripeSubscriptionCreditAmount(stripeUser);
        this.logger.log(`Ajout de ${creditAmount} crédits (abonnement) pour l'utilisateur ${stripeUserId}`);
        // Utiliser $inc pour ajouter les crédits au solde existant
        return this.stripeUserDao.update(getId(stripeUserId), { $inc: { remainingCredits: creditAmount } });
    }

    /**
     * Ajoute des crédits au solde existant d'un utilisateur
     * Utilisé lors de l'achat d'un pack
     */
    async addPackCredits(stripeUserId: SprMongoId, creditsToAdd: number) {
        const stripeUser = await this.stripeUserDao.getById(getId(stripeUserId));
        if (!stripeUser) throw new NotFoundException('Stripe user not found');
        
        this.logger.log(`Ajout de ${creditsToAdd} crédits (pack) pour l'utilisateur ${stripeUserId}`);
        
        // Utiliser $inc pour ajouter les crédits au solde existant
        return this.stripeUserDao.update(getId(stripeUserId), { $inc: { remainingCredits: creditsToAdd } });
    }

    /**
     * Ajoute des crédits à partir d'un priceId de pack
     */
    async addPackCreditsByPriceId(stripeUserId: SprMongoId, priceId: string) {
        const product = await this.stripeProductService.getProductByPriceId(priceId);
        if (!product) {
            this.logger.warn(`Produit non trouvé pour le priceId: ${priceId}`);
            throw new NotFoundException('Product not found for this price');
        }
        
        const credits = product.credits ?? 0;
        if (credits <= 0) {
            this.logger.warn(`Le produit ${priceId} n'a pas de crédits configurés`);
            return;
        }
        
        return this.addPackCredits(stripeUserId, credits);
    }

    private async getStripeSubscriptionCreditAmount(stripeUser: StripeUser): Promise<number> {
        const stripeProduct = await this.stripeProductService.getProduct(getId(stripeUser.product));
        if (!stripeProduct) throw new NotFoundException('Stripe product not found');
        return stripeProduct.credits ?? 0;
    }
}
