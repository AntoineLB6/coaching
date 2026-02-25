import { SprMongoId } from './mongo';

export interface JwtPayload {
    sub: SprMongoId;
    email: string;
    role: string;
}

export interface RefreshTokenPayload {
    sub: SprMongoId;
}
