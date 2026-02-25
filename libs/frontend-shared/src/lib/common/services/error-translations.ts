import { ApiErrorCode } from '@shared/types/api-error.types';

/**
 * Traductions françaises des codes d'erreur API
 */
export const ERROR_TRANSLATIONS: Record<ApiErrorCode, string> = {
    // Auth errors (401)
    [ApiErrorCode.UNAUTHORIZED]: 'Vous devez être connecté pour effectuer cette action',
    [ApiErrorCode.TOKEN_EXPIRED]: 'Votre session a expiré, veuillez vous reconnecter',
    [ApiErrorCode.TOKEN_INVALID]: 'Session invalide, veuillez vous reconnecter',
    [ApiErrorCode.TOKEN_MISSING]: 'Token absent, veuillez vous reconnecter',
    
    // Permission errors (403)
    [ApiErrorCode.FORBIDDEN]: 'Vous n\'avez pas les droits pour effectuer cette action',
    [ApiErrorCode.NOT_AUTHORIZED]: 'Action non autorisée',
    [ApiErrorCode.INSUFFICIENT_CREDITS]: 'Crédits insuffisants pour effectuer cette action',
    
    // Not found errors (404)
    [ApiErrorCode.NOT_FOUND]: 'La ressource demandée n\'existe pas',
    [ApiErrorCode.USER_NOT_FOUND]: 'Utilisateur non trouvé',
    [ApiErrorCode.RESOURCE_NOT_FOUND]: 'Élément non trouvé',
    
    // Validation errors (400)
    [ApiErrorCode.VALIDATION_ERROR]: 'Les données envoyées sont invalides',
    [ApiErrorCode.INVALID_INPUT]: 'Entrée invalide',
    [ApiErrorCode.MISSING_FIELD]: 'Champ obligatoire manquant',
    
    // Conflict errors (409)
    [ApiErrorCode.CONFLICT]: 'Un conflit est survenu',
    [ApiErrorCode.ALREADY_EXISTS]: 'Cet élément existe déjà',
    [ApiErrorCode.ALREADY_BOOKED]: 'Vous avez déjà réservé ce créneau',
    
    // Business logic errors (422)
    [ApiErrorCode.UNPROCESSABLE]: 'Impossible de traiter cette demande',
    [ApiErrorCode.APPOINTMENT_FULL]: 'Ce créneau est complet',
    [ApiErrorCode.APPOINTMENT_PAST]: 'Impossible de réserver un créneau passé',
    
    // Server errors (500)
    [ApiErrorCode.INTERNAL_ERROR]: 'Une erreur inattendue s\'est produite',
    [ApiErrorCode.DATABASE_ERROR]: 'Erreur de base de données',
    [ApiErrorCode.EXTERNAL_SERVICE_ERROR]: 'Un service externe est indisponible',
    
    // Generic
    [ApiErrorCode.UNKNOWN_ERROR]: 'Une erreur inconnue s\'est produite',
};

/**
 * Récupère la traduction d'un code d'erreur
 */
export function getErrorTranslation(code: ApiErrorCode | string): string {
    return ERROR_TRANSLATIONS[code as ApiErrorCode] || ERROR_TRANSLATIONS[ApiErrorCode.UNKNOWN_ERROR];
}
