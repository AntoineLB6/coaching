import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { devConfig } from '@shared/config/dev.config';
import { prodConfig } from '@shared/config/prod.config';
import * as express from 'express';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppointementParticipantModule } from './appointement/appointement-participant/appointement-participant.module';
import { AppointementModule } from './appointement/appointement/appointement.module';
import { AppointementTypeModule } from './appointement-type/appointement-type.module';
import { AuthModule } from './auth/auth.module';
import { CoachModule } from './coach/coach.module';
import { GoogleCalendarModule } from './google-calendar/google-calendar.module';
import { MailModule } from './mail/mail.module';
import { StripeModule } from './stripe/stripe.module';
import { UserModule } from './user/user.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: '../config/.env',
            load: [process.env.NODE_ENV === 'production' ? prodConfig : devConfig],
            isGlobal: true,
        }),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const uri = configService.get<string>('database.uri');
                console.log('[MongoDB] Connecting to:', uri);
                return { uri };
            },
        }),
        AppointementModule,
        AppointementParticipantModule,
        AppointementTypeModule,
        AuthModule,
        CoachModule,
        UserModule,
        StripeModule,
        GoogleCalendarModule,
        MailModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        const uploadsPath = join(process.cwd(), '..', 'uploads');
        console.log('Serving uploads from:', uploadsPath);

        consumer.apply(express.static(uploadsPath)).forRoutes('/uploads');
    }
}
