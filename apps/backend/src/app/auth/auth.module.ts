import { RefreshTokenDao } from '@backend-shared/models/refresh-token/refresh-token.dao';
import { RefreshToken, RefreshTokenSchema } from '@backend-shared/models/refresh-token/refresh-token.model';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { MailModule } from '../mail/mail.module';
import { UserModule } from '../user/user.module';
import { AuthPublicController } from './controllers/auth-public.controller';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthResetPasswordService } from './services/auth-reset-password.service';
import { AuthService } from './services/auth.service';
import { RefreshTokenService } from './services/refresh-token.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

@Module({
    imports: [
        UserModule,
        PassportModule,
        MailModule,
        MongooseModule.forFeature([{ name: RefreshToken.name, schema: RefreshTokenSchema }]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('jwt.secret'),
                signOptions: { expiresIn: configService.get<string>('jwt.expiresInMinutes') + 'm' },
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthPublicController],
    providers: [
        AuthService,
        AuthResetPasswordService,
        RefreshTokenService,
        RefreshTokenDao,
        LocalStrategy,
        JwtStrategy,
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
    ],
})
export class AuthModule {}
