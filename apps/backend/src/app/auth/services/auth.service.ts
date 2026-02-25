import { SafeUser } from '@backend-shared/types/user.types';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { getId } from '@shared/lib/get-id';
import { User } from '@shared/models/user/user.model';
import { JwtPayload, RefreshTokenPayload } from '@shared/types/jwt';
import { addDays } from 'date-fns';
import { RefreshTokenService } from './refresh-token.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly refreshTokenService: RefreshTokenService,
    ) {}

    async login(user: User, ip: string, userAgent: string) {
        return this.generateTokens(user, ip, userAgent);
    }

    async generateTokens(user: SafeUser, ip: string, userAgent: string) {
        const accessToken = this._generateAccessToken(user);

        const refreshTokenPayload: RefreshTokenPayload = { sub: getId(user) };
        const refreshToken = this.jwtService.sign(refreshTokenPayload, {
            secret: this.configService.get<string>('refreshToken.secret'),
            expiresIn: this.configService.get<string>('refreshToken.expiresInDays') + 'd',
        });

        const expiresInDaysString = this.configService.get<string>('refreshToken.expiresInDays');
        if (!expiresInDaysString) throw new Error('Le paramètre refreshToken.expiresInDays est manquant.');
        const expirationDays = parseInt(expiresInDaysString);
        const refreshTokenExpiresDate = addDays(new Date(), expirationDays);

        await this.refreshTokenService.createToken(getId(user), refreshToken, refreshTokenExpiresDate, ip, userAgent);

        return { accessToken, refreshToken };
    }

    async refreshToken(user: User) {
        const accessToken = this._generateAccessToken(user);
        return { accessToken };
    }

    private _generateAccessToken(user: User | SafeUser) {
        const payload: JwtPayload = { sub: getId(user), email: user.email, role: user.role };

        return this.jwtService.sign(payload);
    }
}
