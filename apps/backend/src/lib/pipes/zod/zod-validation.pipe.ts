import { BadRequestException, Logger, PipeTransform } from '@nestjs/common';
import { ZodSchema } from 'zod';

export class ZodValidationPipe implements PipeTransform {
    private readonly logger = new Logger('ZOD SCHEMA');

    constructor(private readonly schema: ZodSchema<unknown>) {}

    transform(value: unknown) {
        const result = this.schema.safeParse(value);
        if (result.success) return result.data;
        this.logger.error('Validation failed', result.error);
        throw new BadRequestException(result.error.format());
    }
}
