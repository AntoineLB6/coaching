import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'spr-pack-success-page',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './pack-success-page.component.html',
    styleUrls: ['./pack-success-page.component.less'],
})
export default class PackSuccessPageComponent {}
