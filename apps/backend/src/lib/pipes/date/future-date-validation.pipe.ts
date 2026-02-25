import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { isAfter, isValid } from 'date-fns';

@Injectable()
export class FutureDatePipe implements PipeTransform {
  transform(value: string) {
    if (!isValid(value)) throw new BadRequestException('Date invalide');
    if (!isAfter(value, new Date()))
      throw new BadRequestException('La date doit être dans le futur');

    return value;
  }
}
