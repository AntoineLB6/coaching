import { APP_PREFIX } from './../../../../libs/frontend-shared/src/lib/common/tokens/app-prefix.token copy';
import { ScopeInterceptor } from '@frontend-shared/lib/common/interceptors/scope.interceptor';
import { ApiBodyInterceptor } from '@frontend-shared/lib/common/interceptors/api-body.interceptor';
import { ErrorInterceptor } from '@frontend-shared/lib/common/interceptors/error.interceptor';
import { ApplicationConfig, provideZoneChangeDetection, importProvidersFrom, inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';

import { appRoutes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { fr_FR, NZ_DATE_LOCALE, provideNzI18n } from 'ng-zorro-antd/i18n';
import { registerLocaleData } from '@angular/common';
import fr from '@angular/common/locales/fr';
import { FormsModule } from '@angular/forms';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { LOCALE_ID } from '@angular/core';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import * as AllIcons from '@ant-design/icons-angular/icons';
import { IconDefinition } from '@ant-design/icons-angular';
import frDateLocale from 'date-fns/locale/fr';
import { AuthInterceptor } from '@frontend-shared/lib/common/auth/interceptors/auth.interceptor';
import { AuthService } from '@frontend-shared/lib/common/auth/services/auth.service';
import { API_SCOPE } from '@frontend-shared/lib/common/tokens/scope.token';
import { APP_TYPE } from '@frontend-shared/lib/common/tokens/app-type.token';

const antDesignIcons = AllIcons as {
    [key: string]: IconDefinition;
};
const icons: IconDefinition[] = Object.keys(antDesignIcons).map((key) => antDesignIcons[key]);

registerLocaleData(fr);

export const appConfig: ApplicationConfig = {
    providers: [
        { provide: LOCALE_ID, useValue: 'fr-FR' },
        { provide: NZ_DATE_LOCALE, useValue: frDateLocale },
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter(appRoutes),
        provideClientHydration(),
        provideHttpClient(withInterceptorsFromDi(), withFetch()),
        provideNzI18n(fr_FR),
        provideNzIcons(icons),
        importProvidersFrom(FormsModule),
        provideAnimationsAsync(),
        provideAppInitializer(() => inject(AuthService).authenticate()),
        { provide: API_SCOPE, useValue: '' },
        { provide: APP_TYPE, useValue: 'user' },
        { provide: APP_PREFIX, useValue: 'jamal_user' },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: ScopeInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: AuthInterceptor,
            multi: true,
        },
        { provide: HTTP_INTERCEPTORS, useClass: ApiBodyInterceptor, multi: true },
        { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
    ],
};
