import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { RefreshToken as RefreshTokenDomain } from '@shared/models/refresh-token/refresh-token.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { RefreshToken, RefreshTokenDocument } from './refresh-token.model';

@Injectable()
export class RefreshTokenDao extends GenericDao<RefreshTokenDocument, RefreshTokenDomain> {
    constructor(
        @InjectModel(RefreshToken.name)
        private readonly refreshTokenModel: Model<RefreshTokenDocument>
    ) {
        super(refreshTokenModel, RefreshTokenDomain);
    }
}
