import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User as UserDomain } from '@shared/models/user/user.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { User, UserDocument } from './user.model';

@Injectable()
export class UserDao extends GenericDao<UserDocument, UserDomain> {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>
    ) {
        super(userModel, UserDomain);
    }
}
