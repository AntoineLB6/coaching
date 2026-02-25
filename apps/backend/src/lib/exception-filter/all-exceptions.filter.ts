import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorCode, ApiErrorResponse } from '@shared/types/api-error.types';
import { ApiException } from '../exceptions/api.exception';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger('Exceptions');

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        const timestamp = new Date().toISOString();
        const path = request.url;
        const method = request.method;
        const ip = request.ip || request.headers['x-forwarded-for'];

        let status: number;
        let message: string;
        let code: ApiErrorCode;
        let details: Record<string, unknown> | undefined;

        if (exception instanceof ApiException) {
            // Notre exception personnalisée avec code
            status = exception.getStatus();
            code = exception.code;
            message = exception.message;
            details = exception.details;
        } else if (exception instanceof HttpException) {
            // Exception NestJS standard
            status = exception.getStatus();
            const res = exception.getResponse();
            message = typeof res === 'string' ? res : (res as any).message || 'Erreur';
            code = this.mapStatusToCode(status);
            
            // Récupérer les détails si présents (ex: validation errors)
            if (typeof res === 'object' && (res as any).details) {
                details = (res as any).details;
            }
        } else {
            // Erreur non gérée
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            message = 'Erreur interne du serveur';
            code = ApiErrorCode.INTERNAL_ERROR;
        }

        this.logger.error(
            `${method} ${path} ${status} [${code}] - ${ip} - ${message}`,
            (exception as any).stack
        );

        const errorResponse: ApiErrorResponse = {
            statusCode: status,
            code,
            message,
            timestamp,
            path,
            ...(details && { details }),
        };

        response.status(status).json(errorResponse);
    }

    /**
     * Mappe un code HTTP vers un code d'erreur API
     */
    private mapStatusToCode(status: number): ApiErrorCode {
        switch (status) {
            case HttpStatus.BAD_REQUEST:
                return ApiErrorCode.VALIDATION_ERROR;
            case HttpStatus.UNAUTHORIZED:
                return ApiErrorCode.UNAUTHORIZED;
            case HttpStatus.FORBIDDEN:
                return ApiErrorCode.FORBIDDEN;
            case HttpStatus.NOT_FOUND:
                return ApiErrorCode.NOT_FOUND;
            case HttpStatus.CONFLICT:
                return ApiErrorCode.CONFLICT;
            case HttpStatus.UNPROCESSABLE_ENTITY:
                return ApiErrorCode.UNPROCESSABLE;
            default:
                return ApiErrorCode.UNKNOWN_ERROR;
        }
    }
}
