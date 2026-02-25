import { Request as ExpressRequest } from 'express';
import { User } from '@shared/models/user/user.model';

export interface SprRequest extends ExpressRequest {
    user: User;
}
