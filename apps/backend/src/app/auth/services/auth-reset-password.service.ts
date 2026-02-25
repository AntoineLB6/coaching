import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { getId } from '@shared/lib/get-id';
import { MailTemplateService } from '../../mail/services/mail-template.service';
import { UserService } from '../../user/services/user.service';

@Injectable()
export class AuthResetPasswordService {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly mailTemplateService: MailTemplateService,
    ) {}

    async sendPasswordReset(email: string) {
        const user = await this.userService.getByEmail(email);
        if (!user) return {};

        const token = this.jwtService.sign({ sub: getId(user), email: user.email }, { expiresIn: '15m' });

        const frontUrl = this.configService.get<string>('frontUrl');
        if (!frontUrl) throw new Error('Missing frontUrl in config');
        const resetLink = `${frontUrl}/auth/reset-password?token=${token}`;

        await this.mailTemplateService.sendTemplate('resetPassword', user.email, {
            name: user.firstName || user.email,
            resetLink,
        });

        return {};
    }

    async resetPassword(token: string, newPassword: string) {
        try {
            const jwtSecret = this.configService.get<string>('jwt.secret');
            if (!jwtSecret) throw new Error('Missing jwtSecret in config');
            const payload = this.jwtService.verify(token, { secret: jwtSecret }) as { sub: string; email: string };

            const user = await this.userService.getById(getId(payload.sub));
            if (!user) throw new NotFoundException('Utilisateur non trouvé');

            await this.userService.updatePassword(getId(user), newPassword);

            return { message: 'Mot de passe mis à jour avec succès' };
        } catch {
            throw new BadRequestException('Token invalide ou expiré');
        }
    }
}
