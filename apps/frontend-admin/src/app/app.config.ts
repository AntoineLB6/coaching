import { APP_PREFIX } from '@frontend-shared/lib/common/tokens/app-prefix.token copy';
import { ScopeInterceptor } from '@frontend-shared/lib/common/interceptors/scope.interceptor';
import { ErrorInterceptor } from '@frontend-shared/lib/common/interceptors/error.interceptor';
import { API_SCOPE } from '@frontend-shared/lib/common/tokens/scope.token';
import { APP_TYPE } from '@frontend-shared/lib/common/tokens/app-type.token';
import { ApplicationConfig, importProvidersFrom, inject, LOCALE_ID, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { registerLocaleData } from '@angular/common';
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import fr from '@angular/common/locales/fr';
import { FormsModule } from '@angular/forms';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { fr_FR, NZ_DATE_LOCALE, provideNzI18n } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { appRoutes } from './app.routes';

import { IconDefinition } from '@ant-design/icons-angular';
import * as AllIcons from '@ant-design/icons-angular/icons';
import { AuthInterceptor } from '@frontend-shared/lib/common/auth/interceptors/auth.interceptor';
import { ApiBodyInterceptor } from '@frontend-shared/lib/common/interceptors/api-body.interceptor';
import { CalendarDateFormatter, CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import frDateLocale from 'date-fns/locale/fr';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { AuthService } from '../../../../libs/frontend-shared/src/lib/common/auth/services/auth.service';
import { AngularCalendarDateFormatter } from '../library/utils/angular-calendar/date-formatter';

const antDesignIcons = AllIcons as {
    [key: string]: IconDefinition;
};
const icons: IconDefinition[] = Object.keys(antDesignIcons).map(key => antDesignIcons[key]);

registerLocaleData(fr);

export const appConfig: ApplicationConfig = {
    providers: [
        { provide: NZ_DATE_LOCALE, useValue: frDateLocale },
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter(appRoutes),
        provideClientHydration(),
        provideHttpClient(withInterceptorsFromDi(), withFetch()),
        provideNzI18n(fr_FR),
        provideNzIcons(icons),
        importProvidersFrom(FormsModule),
        provideAnimationsAsync(),
        importProvidersFrom(
            CalendarModule.forRoot({
                provide: DateAdapter,
                useFactory: adapterFactory,
            }),
            NzModalModule,
            NzDrawerModule,
        ),
        {
            provide: CalendarDateFormatter,
            useClass: AngularCalendarDateFormatter,
        },
        { provide: API_SCOPE, useValue: '/admin' },
        { provide: APP_TYPE, useValue: 'admin' },
        { provide: APP_PREFIX, useValue: 'jamal_admin' },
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
        provideAppInitializer(() => inject(AuthService).authenticate()),
        { provide: LOCALE_ID, useValue: 'fr-FR' },
    ],
};
