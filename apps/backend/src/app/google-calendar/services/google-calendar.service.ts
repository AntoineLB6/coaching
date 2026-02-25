import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';

@Injectable()
export class GoogleCalendarService {
    private readonly oauth2Client;
    private readonly calendar;
    private readonly logger = new Logger(GoogleCalendarService.name);
    private calendarId: string;
    private isActive = false;

    constructor(private readonly ConfigService: ConfigService) {
        this.oauth2Client = new google.auth.OAuth2(
            this.ConfigService.get('google.clientId'),
            this.ConfigService.get('google.clientSecret'),
            this.ConfigService.get('google.redirectUri'),
        );

        this.oauth2Client.setCredentials({
            refresh_token: this.ConfigService.get('google.refreshToken'),
        });

        this.calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

        this.calendarId = this.ConfigService.get('google.calendarId') ?? 'primary';
    }

    async createEvent(title: string, start: Date, end: Date, description?: string) {
        if (!this.isActive) return;

        const event = {
            summary: title,
            description,
            start: { dateTime: start.toISOString() },
            end: { dateTime: end.toISOString() },
        };

        const response = await this.calendar.events.insert({
            calendarId: this.calendarId,
            requestBody: event,
        });

        this.logger.log(`Event created → ${response.data.id}`);

        return response.data;
    }

    async updateEvent(eventId: string, title: string, start: Date, end: Date, description?: string) {
        if (!this.isActive) return;
        const event = {
            summary: title,
            description,
            start: { dateTime: start.toISOString() },
            end: { dateTime: end.toISOString() },
        };

        const response = await this.calendar.events.update({
            calendarId: this.calendarId,
            eventId,
            requestBody: event,
        });

        this.logger.log(`Event updated → ${eventId}`);
        return response.data;
    }

    async deleteEvent(eventId: string) {
        if (!this.isActive) return;
        await this.calendar.events.delete({
            calendarId: this.calendarId,
            eventId,
        });

        this.logger.log(`Event deleted → ${eventId}`);
    }
}
