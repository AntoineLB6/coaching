import { CallHandler, ExecutionContext, Injectable, NestInterceptor, Type, mixin } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { createMulterOptions } from '../utils/multer.utils';

export function DynamicFileInterceptor(fieldName: string, fileType: 'audio' | 'image' | 'pdf'): Type<NestInterceptor> {
    @Injectable()
    class MixinInterceptor implements NestInterceptor {
        private readonly delegate: NestInterceptor;

        constructor(private readonly configService: ConfigService) {
            const options = createMulterOptions(this.configService, fileType);
            const fileInterceptorClass = FileInterceptor(fieldName, options);
            this.delegate = new fileInterceptorClass();
        }

        intercept(context: ExecutionContext, next: CallHandler) {
            return this.delegate.intercept(context, next);
        }
    }

    return mixin(MixinInterceptor);
}
