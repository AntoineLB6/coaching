import { Types } from 'mongoose';

/**
 * Vérifie si une valeur est un ObjectId Mongoose (instance ou objet duck-type).
 */
function isObjectId(v: unknown): v is Types.ObjectId {
    if (!v || typeof v !== 'object') return false;
    if (v instanceof Types.ObjectId) return true;
    return typeof (v as { toString?: unknown }).toString === 'function' && Types.ObjectId.isValid(String((v as Types.ObjectId).toString()));
}

/**
 * Vérifie si une valeur est un Buffer ou la représentation JSON d'un Buffer ({ type: 'Buffer', data: number[] }).
 */
function isBufferLike(v: unknown): v is Buffer | { type: 'Buffer'; data: number[] } {
    if (Buffer.isBuffer(v)) return true;
    if (v && typeof v === 'object' && (v as { type?: string }).type === 'Buffer' && Array.isArray((v as { data?: unknown }).data))
        return true;
    return false;
}

/**
 * Convertit un Buffer ou { type, data } en ObjectId puis en string.
 */
function bufferToObjectIdString(v: Buffer | { type: 'Buffer'; data: number[] }): string {
    const buf = Buffer.isBuffer(v) ? v : Buffer.from((v as { data: number[] }).data);
    return new Types.ObjectId(buf).toString();
}

/**
 * Transforme récursivement un objet "lean" (sortie de Mongoose .lean())
 * en convertissant tous les ObjectId et Buffer (refs MongoDB) en chaînes.
 * Évite que les champs référencés (ex: user, appointement) soient sérialisés en { type: 'Buffer', data: [...] }.
 */
export function transformObjectIdsToStrings<T = unknown>(obj: T): T {
    if (obj == null) return obj;

    if (Array.isArray(obj)) {
        return obj.map((item) => transformObjectIdsToStrings(item)) as T;
    }

    if (isObjectId(obj)) {
        return (obj as Types.ObjectId).toString() as T;
    }

    if (isBufferLike(obj)) {
        return bufferToObjectIdString(obj) as T;
    }

    if (typeof obj === 'object' && obj.constructor === Object) {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(obj)) {
            out[k] = transformObjectIdsToStrings(v);
        }
        return out as T;
    }

    return obj;
}
