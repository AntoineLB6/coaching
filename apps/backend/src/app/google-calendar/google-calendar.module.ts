import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GoogleCalendarService } from './services/google-calendar.service';

@Module({
    imports: [ConfigModule],
    providers: [GoogleCalendarService],
    exports: [GoogleCalendarService],
})
export class GoogleCalendarModule {}
