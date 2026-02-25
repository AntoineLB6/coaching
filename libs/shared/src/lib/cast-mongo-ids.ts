import { Types } from 'mongoose';
import { toObjectId } from './to-object-id';

/** Vérifie qu'une chaîne est un ObjectId MongoDB valide (24 hex). */
const OBJECT_ID_HEX = /^[a-fA-F0-9]{24}$/;

function isMongoIdValue(v: unknown): v is string | Types.ObjectId {
    if (!v) return false;
    if (v instanceof Types.ObjectId) return true;
    return typeof v === 'string' && OBJECT_ID_HEX.test(v);
}

/**
 * Parcourt récursivement un payload (filter, doc, update, etc.) et cast toutes
 * les valeurs SprMongoId (string 24 hex ou ObjectId) en SprMongoObjectId via
 * {@link toObjectId}. Les autres valeurs sont inchangées.
 *
 * Utilisation typique dans un GenericDao : filter, doc, update, et l'argument
 * `id` (scalar) peuvent être passés à ce helper avant d'être envoyés à Mongoose.
 *
 * @example
 * ```ts
 * const filter = castMongoIdsInPayload({ user: userId, appointement: aptId });
 * await model.find(filter);
 * ```
 */
export function castMongoIdsInPayload<T>(payload: T): T {
    if (payload == null) return payload;

    if (isMongoIdValue(payload)) {
        return toObjectId(payload) as T;
    }

    if (Array.isArray(payload)) {
        return payload.map((item) => castMongoIdsInPayload(item)) as T;
    }

    if (typeof payload === 'object' && payload.constructor === Object) {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(payload)) {
            // Réduire les refs peuplées (ex. { _id: ObjectId, ... }) à leur _id pour Mongoose
            const raw =
                v != null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Types.ObjectId) && '_id' in v
                    ? (v as { _id: unknown })._id
                    : v;
            out[k] = castMongoIdsInPayload(raw);
        }
        return out as T;
    }

    return payload;
}
