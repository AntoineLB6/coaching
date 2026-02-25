import { Types } from 'mongoose';
import { SprMongoId } from '../types/mongo';

export function getId(input: any): SprMongoId {
    if (!input) return undefined;
    if (input instanceof Types.ObjectId) return input.toString();
    if (typeof input === 'string' && Types.ObjectId.isValid(input)) return input;
    const id = input._id ?? input.id;
    if (id instanceof Types.ObjectId) return id.toString();
    if (id && typeof id === 'string' && Types.ObjectId.isValid(id)) return id;
    return undefined;
}
