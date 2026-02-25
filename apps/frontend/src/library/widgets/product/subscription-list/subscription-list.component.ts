import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { StripeProductAPI } from '@frontend-shared/lib/common/api/stripe-product.api';
import { getId } from '@shared/lib/get-id';
import { StripeProduct } from '@shared/models/stripe/stripe-product.model';
import { NzTableModule } from 'ng-zorro-antd/table';
import { firstValueFrom } from 'rxjs';
import { NzListModule } from 'ng-zorro-antd/list';

@Component({
    selector: 'spr-subscription-list',
    templateUrl: './subscription-list.component.html',
    styleUrls: ['./subscription-list.component.less'],
    imports: [CommonModule, NzTableModule, NzListModule],
})
export class SubscriptionListComponent implements OnInit {
    public subscriptions: StripeProduct[] = [];

    private readonly crud = injectCrud(StripeProduct);
    private readonly api = inject(StripeProductAPI);

    ngOnInit() {
        this.crud.get('public/stripe/recurring').subscribe((data: StripeProduct[]) => {
            this.subscriptions = data;
        });
    }

    async subscribeToProduct(product: StripeProduct) {
        const res: { url: string } = await firstValueFrom(this.api.post('admin/stripe/checkout', { stripeProduct: getId(product) }));
        window.location.href = res?.url;
    }
}
