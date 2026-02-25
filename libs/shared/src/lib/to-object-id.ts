import { Types } from 'mongoose';
import { SprMongoId, SprMongoObjectId } from '../types/mongo';

/** Regex pour un ObjectId MongoDB valide (24 caractères hexadécimaux). */
const OBJECT_ID_HEX = /^[a-fA-F0-9]{24}$/;

/**
 * Cast un SprMongoId (string | undefined) ou un ObjectId existant en SprMongoObjectId.
 * Les chaînes valides (24 hex) sont converties ; un ObjectId est renvoyé tel quel.
 */
export function toObjectId(id?: SprMongoId | Types.ObjectId): SprMongoObjectId {
    if (!id) return undefined;
    if (id instanceof Types.ObjectId) return id;
    if (typeof id === 'string' && OBJECT_ID_HEX.test(id)) return new Types.ObjectId(id);
    return undefined;
}
