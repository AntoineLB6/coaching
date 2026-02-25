import { Component, inject } from '@angular/core';
import { StripeProductAPI } from '@frontend-shared/lib/common/api/stripe-product.api';
import { StripeProductType } from '@shared/types/stripe.types';
import { MainTitleComponent } from '../../../../../library/widgets/common/main-title/main-title.component';
import { ProductTableComponent } from '../../../../../library/widgets/product/product-table/product-table.component';
import { NzTabsModule } from 'ng-zorro-antd/tabs';

interface ProductTab {
    label: string;
    type: StripeProductType;
}

@Component({
    selector: 'spr-product-list-page',
    standalone: true,
    imports: [ProductTableComponent, MainTitleComponent, NzTabsModule],
    templateUrl: './product-list-page.component.html',
    styleUrls: ['./product-list-page.component.less'],
})
export default class ProductListPageComponent {
    private readonly api = inject(StripeProductAPI);

    readonly tabs: ProductTab[] = [
        { label: 'Packs', type: StripeProductType.PACK },
        { label: 'Abonnements', type: StripeProductType.SUBSCRIPTION },
        { label: 'Ponctuels', type: StripeProductType.ONE_TIME },
        { label: 'Récurrents', type: StripeProductType.RECURRING },
    ];

    selectedTabIndex = 0;

    get currentProductType(): StripeProductType {
        return this.tabs[this.selectedTabIndex].type;
    }

    syncStripe() {
        this.api.post('admin/stripe/sync').subscribe();
    }

    onTabChange(index: number) {
        this.selectedTabIndex = index;
    }
}
