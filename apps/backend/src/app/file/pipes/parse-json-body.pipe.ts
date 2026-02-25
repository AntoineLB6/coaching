import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseJsonPipe implements PipeTransform {
    transform(value: any) {
        if (typeof value !== 'string') {
            throw new BadRequestException('_jsonBody doit être une chaîne JSON.');
        }
        try {
            return JSON.parse(value);
        } catch {
            throw new BadRequestException('JSON invalide dans _jsonBody.');
        }
    }
}
