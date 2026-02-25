import { Module } from '@nestjs/common';
import { MailService } from './services/mail.service';
import { MailTemplateService } from './services/mail-template.service';

@Module({
    providers: [MailService, MailTemplateService],
    exports: [MailService, MailTemplateService],
})
export class MailModule {}
