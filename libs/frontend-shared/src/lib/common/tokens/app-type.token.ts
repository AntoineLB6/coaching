import { InjectionToken } from '@angular/core';

export type AppType = 'user' | 'admin';

export const APP_TYPE = new InjectionToken<AppType>('APP_TYPE');
