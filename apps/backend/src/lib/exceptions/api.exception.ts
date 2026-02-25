import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiErrorCode, ApiErrorOptions } from '@shared/types/api-error.types';

/**
 * Exception API personnalisée avec code d'erreur pour traduction frontend
 */
export class ApiException extends HttpException {
    public readonly code: ApiErrorCode;
    public readonly details?: Record<string, unknown>;

    constructor(
        status: HttpStatus,
        code: ApiErrorCode,
        message: string,
        details?: Record<string, unknown>
    ) {
        super({ code, message, details }, status);
        this.code = code;
        this.details = details;
    }

    static badRequest(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.BAD_REQUEST,
            options.code ?? ApiErrorCode.VALIDATION_ERROR,
            options.message ?? 'Requête invalide',
            options.details
        );
    }

    static unauthorized(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.UNAUTHORIZED,
            options.code ?? ApiErrorCode.UNAUTHORIZED,
            options.message ?? 'Non authentifié',
            options.details
        );
    }

    static forbidden(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.FORBIDDEN,
            options.code ?? ApiErrorCode.FORBIDDEN,
            options.message ?? 'Accès refusé',
            options.details
        );
    }

    static notFound(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.NOT_FOUND,
            options.code ?? ApiErrorCode.NOT_FOUND,
            options.message ?? 'Ressource non trouvée',
            options.details
        );
    }

    static conflict(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.CONFLICT,
            options.code ?? ApiErrorCode.CONFLICT,
            options.message ?? 'Conflit',
            options.details
        );
    }

    static unprocessable(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.UNPROCESSABLE_ENTITY,
            options.code ?? ApiErrorCode.UNPROCESSABLE,
            options.message ?? 'Traitement impossible',
            options.details
        );
    }

    static internal(options: ApiErrorOptions = {}) {
        return new ApiException(
            HttpStatus.INTERNAL_SERVER_ERROR,
            options.code ?? ApiErrorCode.INTERNAL_ERROR,
            options.message ?? 'Erreur interne du serveur',
            options.details
        );
    }
}
