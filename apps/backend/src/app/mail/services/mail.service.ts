import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private transporter: nodemailer.Transporter | undefined;

    constructor() {
        this.initTransporter();
    }

    private async initTransporter() {
        const testAccount = await nodemailer.createTestAccount();
        this.transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: {
                user: 'curtis1@ethereal.email',
                pass: 'Kk37jcSfkJk9tM4N5Z',
            },
        });
        this.logger.log(`Ethereal Email ready (user: ${testAccount.user})`);
    }

    async sendMail(to: string, subject: string, from: string, html?: string, text?: string) {
        if (!this.transporter) throw new Error('Transporter email non initialisé');
        try {
            const info = await this.transporter.sendMail({
                from: from,
                to,
                subject,
                html,
                text,
            });
            const previewUrl = nodemailer.getTestMessageUrl(info);
            if (previewUrl) {
                this.logger.log(`📧 Email envoyé à ${to} — Preview: ${previewUrl}`);
            } else {
                this.logger.log(`📧 Email envoyé à ${to}`);
            }
        } catch (error) {
            this.logger.error('Erreur envoi email', error);
            throw error;
        }
    }
}
