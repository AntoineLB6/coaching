import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthLayoutComponent } from '../../../library/layouts/auth-layout/auth-layout.component';

@Component({
    standalone: true,
    imports: [AuthLayoutComponent, RouterOutlet],
    template: `<spr-auth-layout><router-outlet /></spr-auth-layout>`,
})
export default class AuthPage {}
