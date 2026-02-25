import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BaseAPI } from '@frontend-shared/lib/common/api/base.api';
import { getId } from '@shared/lib/get-id';
import { StripeProduct } from '@shared/models/stripe/stripe-product.model';
import { File as FileModel } from '@shared/models/file/file.model';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { environment } from '@shared/config/frontend.config';

interface ProductModalData {
    product: StripeProduct;
}

@Component({
    selector: 'spr-product-modal',
    standalone: true,
    templateUrl: './product-modal.component.html',
    styleUrls: ['./product-modal.component.less'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        NzFormModule,
        NzInputModule,
        NzButtonModule,
        NzUploadModule,
        NzIconModule,
    ],
})
export class ProductModalComponent implements OnInit {
    readonly nzModalData: ProductModalData = inject(NZ_MODAL_DATA);

    form = new FormGroup({
        productName: new FormControl<string>('', [Validators.required]),
    });

    fileList: NzUploadFile[] = [];
    previewImage: string | null = null;

    private readonly api = inject(BaseAPI);
    private readonly modalRef = inject(NzModalRef);

    get uploadUrl(): string {
        return `${environment.basePath}admin/stripe/products/${getId(this.nzModalData.product)}`;
    }

    private getExistingImageUrl(): string | null {
        if (!this.nzModalData.product.picture) return null;
        const file = this.nzModalData.product.picture as FileModel;
        return file.filename ? `${environment.basePath}uploads/${file.filename}` : null;
    }

    ngOnInit() {
        if (this.nzModalData?.product) {
            this.form.patchValue({
                productName: this.nzModalData.product.productName,
            });

            this.previewImage = this.getExistingImageUrl();
        }
    }

    beforeUpload = (file: NzUploadFile): boolean => {
        this.fileList = [file];
        
        // Preview de l'image
        const reader = new FileReader();
        reader.onload = (e) => {
            this.previewImage = e.target?.result as string;
        };
        reader.readAsDataURL(file as unknown as File);
        
        return false; // Empêche l'upload automatique
    };

    removeFile = (): boolean => {
        this.fileList = [];
        this.previewImage = this.getExistingImageUrl();
        return true;
    };

    submit() {
        if (this.form.valid) {
            const formData = new FormData();
            formData.append('productName', this.form.value.productName || '');
            
            if (this.fileList.length > 0) {
                formData.append('picture', this.fileList[0] as unknown as File);
            }

            this.api.patch<StripeProduct>(
                `admin/stripe/products/${getId(this.nzModalData.product)}`,
                formData
            ).subscribe({
                next: () => {
                    this.modalRef.close(true);
                },
                error: () => {
                    // Error is handled by global error handler
                },
            });
        }
    }

    cancel() {
        this.modalRef.close(false);
    }
}
