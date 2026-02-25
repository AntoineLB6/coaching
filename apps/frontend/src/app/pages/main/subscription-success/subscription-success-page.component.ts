import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'spr-subscription-success-page',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './subscription-success-page.component.html',
    styleUrls: ['./subscription-success-page.component.less'],
})
export default class SubscriptionSuccessPageComponent {}
