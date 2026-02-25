import { RefreshTokenDao } from '@backend-shared/models/refresh-token/refresh-token.dao';
import { Injectable } from '@nestjs/common';
import { getId } from '@shared/lib/get-id';
import { SprMongoId } from '@shared/types/mongo';
import * as bcrypt from 'bcrypt';
import { toObjectId } from '@shared/lib/to-object-id';

@Injectable()
export class RefreshTokenService {
    constructor(private readonly refreshTokenDao: RefreshTokenDao) {}

    async createToken(userId: SprMongoId, token: string, expiresAt: Date, ip?: string, userAgent?: string) {
        const hashedToken = await bcrypt.hash(token, 10);

        return this.refreshTokenDao.create({
            user: toObjectId(userId),
            hashedToken,
            expiresAt,
            ip,
            userAgent,
        });
    }

    async isValid(userId: string, token: string): Promise<boolean> {
        const tokens = await this.refreshTokenDao.getAll({
            userId,
            isRevoked: false,
            expiresAt: { $gt: new Date() },
        });

        for (const entry of tokens) {
            const match = await bcrypt.compare(token, entry.hashedToken);
            if (match) return true;
        }

        return false;
    }

    async revokeToken(userId: string, token: string): Promise<void> {
        const tokens = await this.refreshTokenDao.getAll({
            userId,
            isRevoked: false,
            expiresAt: { $gt: new Date() },
        });

        for (const entry of tokens) {
            const match = await bcrypt.compare(token, entry.hashedToken);
            if (match) {
                await this.refreshTokenDao.update(getId(entry), { isRevoked: true });
                break;
            }
        }
    }

    async revokeAll(userId: string): Promise<void> {
        await this.refreshTokenDao.updateMany({ userId, isRevoked: false }, { $set: { isRevoked: true } });
    }
}
