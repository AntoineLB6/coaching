import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MainLayoutComponent } from '../../../library/layouts/main-layout/main-layout.component';

@Component({
    standalone: true,
    imports: [MainLayoutComponent, RouterOutlet],
    template: `
        <spr-main-layout>
            <router-outlet />
        </spr-main-layout>
    `,
})
export default class MainPage {}
