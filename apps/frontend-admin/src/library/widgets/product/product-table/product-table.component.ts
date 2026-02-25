import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, SimpleChanges } from '@angular/core';
import { injectCrud } from '@frontend-shared/lib/common/api/crud.api';
import { StripeProduct } from '@shared/models/stripe/stripe-product.model';
import { StripeProductType } from '@shared/types/stripe.types';
import { File } from '@shared/models/file/file.model';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ProductModalComponent } from '../product-modal/product-modal.component';
import { environment } from '@shared/config/frontend.config';

@Component({
    selector: 'spr-product-table',
    templateUrl: './product-table.component.html',
    styleUrls: ['./product-table.component.less'],
    imports: [CommonModule, NzTableModule, NzButtonModule, NzIconModule],
})
export class ProductTableComponent implements OnChanges {
    @Input() productType: StripeProductType = StripeProductType.SUBSCRIPTION;

    public products: StripeProduct[] = [];
    public readonly basePathWithoutApi = environment.basePathWithoutApi;

    private readonly crud = injectCrud(StripeProduct);
    private readonly modalService = inject(NzModalService);

    private readonly typeToEndpoint: Record<StripeProductType, string> = {
        [StripeProductType.PACK]: 'admin/stripe/products/pack',
        [StripeProductType.SUBSCRIPTION]: 'admin/stripe/products/subscription',
        [StripeProductType.ONE_TIME]: 'admin/stripe/products/one-time',
        [StripeProductType.RECURRING]: 'admin/stripe/products/recurring',
    };

    ngOnChanges(changes: SimpleChanges) {
        if (changes['productType']) {
            this.loadProducts();
        }
    }

    loadProducts() {
        const endpoint = this.typeToEndpoint[this.productType];
        this.crud.get(endpoint).subscribe((data: StripeProduct[]) => {
            this.products = data;
        });
    }

    editProduct(product: StripeProduct, event: Event) {
        event.stopPropagation();
        
        const modal = this.modalService.create({
            nzTitle: 'Modifier le produit',
            nzContent: ProductModalComponent,
            nzData: { product },
            nzFooter: null,
            nzWidth: 500,
        });

        modal.afterClose.subscribe((result) => {
            if (result) {
                this.loadProducts();
            }
        });
    }

    getImageUrl(product: StripeProduct): string | null {
        if (!product.picture) return null;
        // picture is populated as File object
        const file = product.picture as File;
        return file.filename ? `${this.basePathWithoutApi}uploads/${file.filename}` : null;
    }
}
