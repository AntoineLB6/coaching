import { SprRequest } from '@backend-shared/types/express.types';
import { Body, Controller, Post, Req, Request, Res, UnauthorizedException, UseGuards, UsePipes } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { getId } from '@shared/lib/get-id';
import { RefreshTokenPayload } from '@shared/types/jwt';
import { Response } from 'express';
import {
    CreateUserDtoSchema,
    ForgotPasswordBodySchema,
    ResetPasswordBodySchema,
} from '../../swagger-dto';
import { Public } from '../../../lib/decorators/public.decorator';
import { ZodValidationPipe } from '../../../lib/pipes/zod/zod-validation.pipe';
import { CreateUserDto, CreateUserSchemaZod } from '../../user/dto/create-user.dto';
import { UserService } from '../../user/services/user.service';
import { LocalAuthGuard } from '../guards/local-auth.guard';
import { AuthResetPasswordService } from '../services/auth-reset-password.service';
import { AuthService } from '../services/auth.service';

type AppType = 'user' | 'admin';

@ApiTags('Auth')
@Public()
@Controller('public/auth')
export class AuthPublicController {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
        private readonly authService: AuthService,
        private readonly authResetPasswordService: AuthResetPasswordService,
        private readonly configService: ConfigService,
    ) {}

    @UseGuards(LocalAuthGuard)
    @Post('login')
    @ApiOperation({ summary: 'Connexion (email + password)' })
    @ApiBody({ schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } }, required: ['email', 'password'] } })
    @ApiOkResponse({ description: 'Token JWT', schema: { type: 'object', properties: { accessToken: { type: 'string' } } } })
    @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
    async login(@Request() req: SprRequest, @Res({ passthrough: true }) res: Response) {
        const ip = req.ip ?? 'unknown';
        const userAgent = req.get('User-Agent') ?? 'unknown';
        if (!req.user) {
            throw new UnauthorizedException('Utilisateur non authentifié');
        }

        const { accessToken, refreshToken } = await this.authService.login(req.user, ip, userAgent);
        const appType = this.getAppType(req);

        res.cookie(this.getCookieName(appType), refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            path: '/api/public/auth/refresh',
            maxAge: 90 * 24 * 60 * 60 * 1000,
        });

        return { accessToken };
    }

    @Post('logout')
    @ApiOperation({ summary: 'Déconnexion (invalide le cookie refresh)' })
    @ApiOkResponse({ description: 'Message de déconnexion', schema: { type: 'object', properties: { message: { type: 'string' } } } })
    async logout(@Req() req: SprRequest, @Res({ passthrough: true }) res: Response) {
        const appType = this.getAppType(req);

        res.cookie(this.getCookieName(appType), '', {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            path: '/api/public/auth/refresh',
            maxAge: 0,
        });

        return { message: 'Déconnecté avec succès' };
    }

    @Post('register')
    @ApiOperation({ summary: 'Inscription d’un nouvel utilisateur' })
    @ApiBody({ type: CreateUserDtoSchema })
    @ApiOkResponse({ description: 'Utilisateur créé' })
    @UsePipes(new ZodValidationPipe(CreateUserSchemaZod))
    async register(@Body() dto: CreateUserDto) {
        return this.userService.register(dto);
    }

    @Post('refresh')
    @ApiOperation({ summary: 'Rafraîchir le token (cookie refresh requis)' })
    @ApiOkResponse({ description: 'Nouveau accessToken', schema: { type: 'object', properties: { accessToken: { type: 'string' } } } })
    @ApiUnauthorizedResponse({ description: 'Refresh token absent ou invalide' })
    async refresh(@Req() req: SprRequest) {
        const appType = this.getAppType(req);
        const cookieName = this.getCookieName(appType);
        const refreshToken = req.cookies?.[cookieName];
        
        if (!refreshToken) {
            throw new UnauthorizedException('No refresh token provided');
        }

        try {
            const payload = this.jwtService.verify<RefreshTokenPayload>(refreshToken, {
                secret: this.configService.get<string>('refreshToken.secret'),
            });

            const user = await this.userService.getById(getId(payload.sub));
            if (!user) throw new UnauthorizedException();

            return this.authService.refreshToken(user);
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    @Post('forgot-password')
    @ApiOperation({ summary: 'Demande de réinitialisation mot de passe (envoi email)' })
    @ApiBody({ type: ForgotPasswordBodySchema })
    @ApiOkResponse({ description: 'Email envoyé si le compte existe' })
    async forgotPassword(@Body('email') email: string) {
        return this.authResetPasswordService.sendPasswordReset(email);
    }

    @Post('reset-password')
    @ApiOperation({ summary: 'Réinitialisation du mot de passe avec le token reçu par email' })
    @ApiBody({ type: ResetPasswordBodySchema })
    @ApiOkResponse({ description: 'Mot de passe mis à jour' })
    async resetPassword(@Body() body: { token: string; password: string }) {
        return this.authResetPasswordService.resetPassword(body.token, body.password);
    }

    private getAppType(req: SprRequest): AppType {
        const appType = req.get('X-App-Type');
        return appType === 'admin' ? 'admin' : 'user';
    }

    private getCookieName(appType: AppType): string {
        return `refreshToken_${appType}`;
    }
}
