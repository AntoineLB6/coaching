import { StripeProductDao } from '@backend-shared/models/stripe/stripe-product.dao';
import { Injectable, NotFoundException } from '@nestjs/common';
import { getId } from '@shared/lib/get-id';
import { SprMongoId } from '@shared/types/mongo';
import { StripeProductType } from '@shared/types/stripe.types';
import { FileService } from '../../file/services/file.service';

@Injectable()
export class StripeProductService {
    constructor(
        private readonly stripeProductDao: StripeProductDao,
        private readonly fileService: FileService
    ) {}

    async listSubscriptionProducts() {
        const stripeProducts = await this.stripeProductDao.getAll({ type: StripeProductType.SUBSCRIPTION });
        return stripeProducts.map(product => ({
            amount: product.amount,
            _id: getId(product),
            productName: product.productName,
        }));
    }

    async listPackProducts() {
        const stripeProducts = await this.stripeProductDao.getAll({ type: StripeProductType.PACK });
        return stripeProducts.map(product => ({
            amount: product.amount,
            _id: getId(product),
            productName: product.productName,
            credits: product.credits,
        }));
    }

    async listShopProducts() {
        const stripeProducts = await this.stripeProductDao.getAll({ type: StripeProductType.ONE_TIME });
        return stripeProducts.map(product => ({
            amount: product.amount,
            _id: getId(product),
            productName: product.productName,
        }));
    }

    async getProduct(stripeProductId: SprMongoId) {
        const product = await this.stripeProductDao.getById(stripeProductId);
        if (!product) throw new Error('Product not found');
        return product;
    }
    
    async getSubscriptionProductByPriceId(priceId: string) {
        return this.stripeProductDao.getOne({ priceId, type: StripeProductType.SUBSCRIPTION });
    }

    async getProductByPriceId(priceId: string) {
        return this.stripeProductDao.getOne({ priceId });
    }

    async getPackProductByPriceId(priceId: string) {
        return this.stripeProductDao.getOne({ priceId, type: StripeProductType.PACK });
    }

    // ===== Admin methods =====

    async getProductsByType(type: StripeProductType) {
        return this.stripeProductDao.getAll({ type }, { populate: 'picture' });
    }

    async updateProduct(id: SprMongoId, data: { productName?: string }, file?: Express.Multer.File) {
        const updateData: { productName?: string; picture?: SprMongoId } = {};
        
        if (data.productName) {
            updateData.productName = data.productName;
        }

        if (file) {
            const createdFile = await this.fileService.createByFile(file);
            updateData.picture = getId(createdFile);
        }

        const product = await this.stripeProductDao.update(id, updateData, { populate: 'picture' });
        if (!product) {
            throw new NotFoundException('Produit non trouvé');
        }
        return product;
    }
}
