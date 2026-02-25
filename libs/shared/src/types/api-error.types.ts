/**
 * Codes d'erreur API standardisés
 * Utilisés pour la traduction côté frontend
 */
export enum ApiErrorCode {
    // Auth errors (401)
    UNAUTHORIZED = 'UNAUTHORIZED',
    TOKEN_EXPIRED = 'TOKEN_EXPIRED',
    TOKEN_INVALID = 'TOKEN_INVALID',
    TOKEN_MISSING = 'TOKEN_MISSING',
    
    // Permission errors (403)
    FORBIDDEN = 'FORBIDDEN',
    NOT_AUTHORIZED = 'NOT_AUTHORIZED',
    INSUFFICIENT_CREDITS = 'INSUFFICIENT_CREDITS',
    
    // Not found errors (404)
    NOT_FOUND = 'NOT_FOUND',
    USER_NOT_FOUND = 'USER_NOT_FOUND',
    RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
    
    // Validation errors (400)
    VALIDATION_ERROR = 'VALIDATION_ERROR',
    INVALID_INPUT = 'INVALID_INPUT',
    MISSING_FIELD = 'MISSING_FIELD',
    
    // Conflict errors (409)
    CONFLICT = 'CONFLICT',
    ALREADY_EXISTS = 'ALREADY_EXISTS',
    ALREADY_BOOKED = 'ALREADY_BOOKED',
    
    // Business logic errors (422)
    UNPROCESSABLE = 'UNPROCESSABLE',
    APPOINTMENT_FULL = 'APPOINTMENT_FULL',
    APPOINTMENT_PAST = 'APPOINTMENT_PAST',
    
    // Server errors (500)
    INTERNAL_ERROR = 'INTERNAL_ERROR',
    DATABASE_ERROR = 'DATABASE_ERROR',
    EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
    
    // Generic
    UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

/**
 * Structure de réponse d'erreur API
 */
export interface ApiErrorResponse {
    statusCode: number;
    code: ApiErrorCode;
    message: string;
    details?: Record<string, unknown>;
    timestamp: string;
    path: string;
}

/**
 * Options pour la création d'exceptions API
 */
export interface ApiErrorOptions {
    code?: ApiErrorCode;
    message?: string;
    details?: Record<string, unknown>;
}
