import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { isValid, startOfHour } from 'date-fns';

@Injectable()
export class OClockDatePipe implements PipeTransform {
  transform(value: string): Date {
    const date = new Date(value);

    if (!isValid(date)) {
      throw new BadRequestException('Date invalide');
    }

    return startOfHour(date);
  }
}
