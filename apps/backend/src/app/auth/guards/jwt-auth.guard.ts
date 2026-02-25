import { Roles } from '@backend-shared/models/user/user.model';
import { ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { ApiErrorCode } from '@shared/types/api-error.types';
import { IS_ADMIN_KEY } from '../../../lib/decorators/admin.decorator';
import { IS_PUBLIC_KEY } from '../../../lib/decorators/public.decorator';
import { ApiException } from '../../../lib/exceptions/api.exception';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(private readonly reflector: Reflector) {
        super();
    }

    canActivate(context: ExecutionContext) {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
        if (isPublic) {
            return true;
        }
        return super.canActivate(context);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
        if (err) throw err;
        
        if (!user) {
            // Token absent - erreur silencieuse côté frontend (refresh token tenté automatiquement)
            throw ApiException.unauthorized({
                code: ApiErrorCode.TOKEN_MISSING,
                message: 'Token absent',
            });
        }

        const isAdminRoute = this.reflector.getAllAndOverride<boolean>(IS_ADMIN_KEY, [context.getHandler(), context.getClass()]);

        if (isAdminRoute && ![Roles.Admin, Roles.Superadmin].includes(user.role)) throw new ForbiddenException('Accès réservé aux administrateurs');

        return user;
    }
}
