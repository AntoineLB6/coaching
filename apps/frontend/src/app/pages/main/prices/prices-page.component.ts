import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { StripeProductAPI } from '@frontend-shared/lib/common/api/stripe-product.api';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { getId } from '@shared/lib/get-id';
import { StripeProduct } from '@shared/models/stripe/stripe-product.model';
import { firstValueFrom, forkJoin } from 'rxjs';

@Component({
    selector: 'spr-prices-page',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './prices-page.component.html',
    styleUrls: ['./prices-page.component.less'],
})
export default class PricesPageComponent implements OnInit {
    public subscriptions: StripeProduct[] = [];
    public packs: StripeProduct[] = [];

    private readonly crud = injectCrud(StripeProduct);
    private readonly api = inject(StripeProductAPI);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    ngOnInit() {
        forkJoin({
            subscriptions: this.crud.get('public/stripe/subscription'),
            packs: this.crud.get('public/stripe/pack')
        }).subscribe(({ subscriptions, packs }) => {
            this.subscriptions = subscriptions;
            this.packs = packs.sort((a, b) => (a.credits ?? 0) - (b.credits ?? 0));
            
            const productId = this.route.snapshot.queryParamMap.get('productId');
            if (productId && this.authService.isAuthenticated()) {
                const allProducts = [...subscriptions, ...packs];
                const product = allProducts.find(p => getId(p) === getId(productId));
                if (product) {
                    this.purchaseProduct(product);
                }
            }
        });
    }

    async purchaseProduct(product: StripeProduct) {
        if (!this.authService.isAuthenticated()) {
            this.router.navigate(['/auth/login'], {
                queryParams: { redirect: '/prices', productId: getId(product) },
            });
            return;
        }

        const res: { url: string } = await firstValueFrom(
            this.api.post('stripe/checkout', { stripeProduct: getId(product) })
        );
        window.location.href = res?.url;
    }

    formatPrice(amount: number, currency: string): string {
        const roundedAmount = Math.round(amount * 100) / 100;
        return `${roundedAmount} ${currency === 'eur' ? '€' : (currency ?? '€').toUpperCase()}`;
    }

    formatInterval(interval: string): string {
        if (!interval) return '';
        const intervalMap: { [key: string]: string } = {
            month: 'mois',
            year: 'an',
            week: 'semaine',
            day: 'jour',
        };
        return intervalMap[interval.toLowerCase()] || interval;
    }

    formatCredits(credits: number | undefined): string {
        if (!credits) return '';
        return credits === 1 ? '1 crédit' : `${credits} crédits`;
    }
}
