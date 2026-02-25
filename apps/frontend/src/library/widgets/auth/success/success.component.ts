import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthModule } from '@frontend-shared/lib/common/auth/auth.module';
import { NzFormModule } from 'ng-zorro-antd/form';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'spr-success',
    templateUrl: './success.component.html',
    styleUrls: ['./success.component.less'],
    standalone: true,
    imports: [AuthModule, ReactiveFormsModule, NzFormModule, RouterModule, CommonModule],
})
export class SuccessComponent implements OnInit, OnDestroy {
    public action: 'login' | 'register' = 'login';
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    public clearTimeout: number | null = null;

    ngOnInit(): void {
        const actionParam = this.route.snapshot.queryParamMap.get('action');
        if (actionParam === 'register') {
            this.action = 'register';
        } else {
            this.action = 'login';
        }

        this.clearTimeout = setTimeout(() => {
            this.router.navigate(['/home'], { replaceUrl: true });
        }, 6000);
    }
    
    ngOnDestroy(): void {
        if (this.clearTimeout) {
            clearTimeout(this.clearTimeout);
        }
    }

    goHome(): void {
        this.router.navigate(['/home'], { replaceUrl: true });
    }
}
