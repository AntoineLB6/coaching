import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger('HTTP');

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const req = context.switchToHttp().getRequest();
        const res = context.switchToHttp().getResponse();

        const { method, originalUrl, body, headers } = req;
        const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

        const now = Date.now();

        return next.handle().pipe(
            tap(() => {
                const { statusCode } = res;
                const responseTime = Date.now() - now;

                this.logger.log(`${statusCode} - ${method} ${originalUrl} | ${ip} | ${responseTime}ms`);

                const safeHeaders = {
                    'user-agent': headers['user-agent'],
                    authorization: headers['authorization'] ? '***' : undefined,
                };
                this.logger.debug(`Headers: ${JSON.stringify(safeHeaders)}`);

                const safeBody = Buffer.isBuffer(body)
                    ? body.toString('utf8')
                    : { ...body };

                this.logger.debug(`Body: ${JSON.stringify(safeBody)}`);
            })
        );
    }
}
