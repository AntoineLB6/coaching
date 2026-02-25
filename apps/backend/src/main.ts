/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger, RequestMethod } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import { AppModule } from './app/app.module';
import { AllExceptionsFilter } from './lib/exception-filter/all-exceptions.filter';
import { LoggingInterceptor } from './lib/interceptors/logging.interceptor';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const globalPrefix = 'api';
    app.setGlobalPrefix(globalPrefix, {
        exclude: [
            { path: 'uploads', method: RequestMethod.ALL },
            { path: 'uploads/(.*)', method: RequestMethod.ALL },
        ],
    });

    const swaggerConfig = new DocumentBuilder()
        .setTitle('Jamal API')
        .setDescription('Documentation de l’API backend Jamal')
        .setVersion('1.0')
        .addBearerAuth(
            { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
            'access-token',
        )
        .addTag('App', 'Routes racine')
        .addTag('Auth', 'Authentification (login, register, refresh, reset password)')
        .addTag('User', 'Utilisateur connecté (profil, mot de passe)')
        .addTag('User Admin', 'Gestion des utilisateurs (admin)')
        .addTag('Appointement', 'Créneaux / rendez-vous')
        .addTag('Appointement Admin', 'Gestion des créneaux (admin)')
        .addTag('Appointement Public', 'Créneaux en lecture publique')
        .addTag('Appointement Participant', 'Participations aux créneaux')
        .addTag('Appointement Participant Admin', 'Gestion des participations (admin)')
        .addTag('Appointement Participant Public', 'Participations en lecture publique')
        .addTag('Coach', 'Coachs (admin + public)')
        .addTag('Stripe', 'Paiements et abonnements Stripe')
        .addTag('Stripe Admin', 'Gestion Stripe (admin)')
        .addTag('Stripe Public', 'Catalogue produits Stripe public')
        .addTag('Webhook', 'Webhooks Stripe')
        .build();
    
    if (process.env.NODE_ENV !== 'production') {
    const document = SwaggerModule.createDocument(app, swaggerConfig);
        SwaggerModule.setup(`${globalPrefix}/docs`, app, document, {
            swaggerOptions: { persistAuthorization: true },
        });
    }

    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:4200', 'http://localhost:4300'];
    Logger.log(`CORS allowed origins: ${allowedOrigins.join(', ')}`);
    app.enableCors({ origin: allowedOrigins, credentials: true });
    app.use(cookieParser());
    app.useGlobalInterceptors(new LoggingInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    app.use('/api/webhook', bodyParser.raw({ type: 'application/json' }));
    const port = process.env.PORT || 3000;
    await app.listen(port);

    const myIp = process.env.MY_IP || 'http://localhost';
    Logger.log(`🚀 Application is running on: ${myIp}:${port}/${globalPrefix}`);
    if (process.env.NODE_ENV !== 'production') {
        Logger.log(`📚 Swagger: ${myIp}:${port}/${globalPrefix}/docs`);
    }
}

bootstrap();
