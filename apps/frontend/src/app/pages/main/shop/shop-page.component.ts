import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { StripeProductAPI } from '@frontend-shared/lib/common/api/stripe-product.api';
import { getId } from '@shared/lib/get-id';
import { StripeProduct } from '@shared/models/stripe/stripe-product.model';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'spr-shop-page',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './shop-page.component.html',
    styleUrls: ['./shop-page.component.less'],
})
export default class ShopPageComponent implements OnInit {
    public products: StripeProduct[] = [];

    private readonly crud = injectCrud(StripeProduct);
    private readonly api = inject(StripeProductAPI);

    ngOnInit() {
        this.crud.get('public/stripe/shop').subscribe((data: StripeProduct[]) => {
            this.products = data;
        });
    }

    async bookProduct(product: StripeProduct) {
        const res: { url: string } = await firstValueFrom(
            this.api.post('admin/stripe/checkout', { stripeProduct: getId(product) })
        );
        window.location.href = res?.url;
    }

    formatPrice(amount: number, currency: string): string {
        return `${amount} ${currency === 'eur' ? '€' : (currency ?? '').toUpperCase()}`;
    }
}