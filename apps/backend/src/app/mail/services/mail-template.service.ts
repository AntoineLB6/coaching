import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as handlebars from 'handlebars';
import * as templates from '../templates/mail-templates.json';
import { MailService } from './mail.service';

type MailTemplate = {
    subject: string;
    text: string;
    html: string;
};

type MailTemplates = Record<string, MailTemplate>;

@Injectable()
export class MailTemplateService {
    private readonly templates = templates as MailTemplates;
    private readonly fromEmail: string;

    constructor(private readonly configService: ConfigService, private readonly mailService: MailService) {
        const fromEmail = this.configService.get<string>('mail.fromEmail');
        if (!fromEmail) throw new Error("La variable fromEmail n'est pas définie.");
        this.fromEmail = fromEmail;
    }

    /**
     * Envoie un email basé sur un template
     * @param templateName le nom du template (clé JSON)
     * @param to destinataire
     * @param variables objet contenant les variables dynamiques
     */
    async sendTemplate(templateName: string, to: string, variables: Record<string, unknown>) {
        const template = this.templates[templateName];
        if (!template) throw new Error(`Template "${templateName}" introuvable`);

        const subject = handlebars.compile(template.subject)(variables);
        const text = template.text ? handlebars.compile(template.text)(variables) : undefined;
        const html = template.html ? handlebars.compile(template.html)(variables) : undefined;

        await this.mailService.sendMail(to, subject, this.fromEmail, html, text);
    }
}
