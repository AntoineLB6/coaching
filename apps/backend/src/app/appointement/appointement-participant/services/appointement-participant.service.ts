import { AppointementDao } from '@backend-shared/models/appointement/appointement.dao';
import { AppointementParticipantDao } from '@backend-shared/models/appointement/appointement-participant.dao';
import { StripeUserDao } from '@backend-shared/models/stripe/stripe-user.dao';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getId } from '@shared/lib/get-id';
import { AppointementParticipant } from '@shared/models/appointement/appointement-participant.model';
import { SprMongoId } from '@shared/types/mongo';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FilterQuery, PopulateOptions } from 'mongoose';
import { MailTemplateService } from '../../../mail/services/mail-template.service';

@Injectable()
export class AppointementParticipantService {
    constructor(
        private readonly appointementParticipantDao: AppointementParticipantDao,
        private readonly stripeUserDao: StripeUserDao,
        private readonly appointementDao: AppointementDao,
        private readonly mailTemplateService: MailTemplateService,
        private readonly configService: ConfigService,
    ) {}

    getAll(
        filter?: FilterQuery<AppointementParticipant>,
        options?: { populate?: string | PopulateOptions | (string | PopulateOptions)[] },
    ): Promise<AppointementParticipant[]> | void {
        return this.appointementParticipantDao.getAll(filter ?? {}, options);
    }

    async getById(id: SprMongoId): Promise<AppointementParticipant> {
        const appointementParticipant = await this.appointementParticipantDao.getById(id);
        if (!appointementParticipant) throw new NotFoundException('Rendez-vous non trouvé');
        return appointementParticipant;
    }

    async create(appointementId: SprMongoId, user: SprMongoId): Promise<AppointementParticipant> {
        const appointement = await this.appointementDao.getById(appointementId, { queryProfile: 'withCoach' });
        if (!appointement) throw new NotFoundException('Créneau non trouvé');
        const status = (appointement as { status?: string }).status;
        if (status === 'cancelled') throw new BadRequestException('Ce créneau a été annulé.');

        const existing = await this.appointementParticipantDao.getOne({
            appointement: appointementId,
            user,
            $or: [{ status: 'confirmed' }, { status: { $exists: false } }],
        });
        if (existing) throw new BadRequestException('Vous participez déjà à ce rendez-vous.');

        const confirmedCount = await this.appointementParticipantDao.countConfirmedByAppointement(appointementId);
        if (confirmedCount >= appointement.nbParticipants) throw new BadRequestException('Ce créneau est complet.');

        const stripeUser = await this.stripeUserDao.getOne({ user: getId(user) });
        if (!stripeUser) throw new NotFoundException('Utilisateur non trouvé');
        if (stripeUser.remainingCredits <= 0) throw new BadRequestException('Vous n\'avez plus de crédits disponibles.');

        await this.stripeUserDao.update(getId(user), { remainingCredits: stripeUser.remainingCredits - 1 });

        return this.appointementParticipantDao.participate(appointementId, user);
    }

    /** Annule la participation (utilisateur) : status → cancelled, rembourse le crédit, envoie un mail à l’admin. */
    async cancelParticipation(id: SprMongoId): Promise<AppointementParticipant> {
        const participant = await this.appointementParticipantDao.getById(id, {
            populate: [{ path: 'user', select: 'email firstName lastName' }, { path: 'appointement', populate: [{ path: 'type' }, { path: 'coach' }] }],
        });
        if (!participant) throw new NotFoundException('Participation non trouvée');

        const status = (participant as { status?: string }).status;
        if (status === 'cancelled') throw new BadRequestException('Cette participation est déjà annulée.');

        await this.appointementParticipantDao.update(id, { status: 'cancelled' } as any);

        const userId = getId(participant.user);
        const stripeUser = await this.stripeUserDao.getOne({ user: getId(userId) });
        if (stripeUser) {
            await this.stripeUserDao.update(getId(userId), { remainingCredits: stripeUser.remainingCredits + 1 });
        }

        const userObj = (participant as { user?: { email?: string; firstName?: string; lastName?: string } }).user;
        const apt = (participant as { appointement?: { startDate?: Date; type?: { name?: string } } }).appointement;
        const adminEmail = this.configService.get<string>('mail.adminEmail');
        if (adminEmail && userObj?.email && apt) {
            try {
                const userName = [userObj.firstName, userObj.lastName].filter(Boolean).join(' ') || 'Participant';
                const typeName = typeof apt.type === 'object' && apt.type !== null && 'name' in apt.type ? (apt.type as { name: string }).name : 'Cours';
                const start = apt.startDate ? new Date(apt.startDate) : new Date();
                await this.mailTemplateService.sendTemplate('participationCancelled', adminEmail, {
                    userName,
                    userEmail: userObj.email,
                    date: format(start, 'EEEE d MMMM yyyy', { locale: fr }),
                    time: format(start, 'HH:mm'),
                    typeName,
                });
            } catch {
                // ignore mail error
            }
        }

        const updated = await this.appointementParticipantDao.getById(id);
        return updated ?? participant;
    }

    async delete(id: SprMongoId): Promise<AppointementParticipant> {
        const participant = await this.appointementParticipantDao.getById(id);
        if (!participant) throw new NotFoundException('Participation non trouvée');

        const result = await this.appointementParticipantDao.delete(id);
        if (!result) throw new NotFoundException('Rendez-vous non trouvé');

        const userId = getId(participant.user);
        const stripeUser = await this.stripeUserDao.getOne({ user: getId(userId) });
        if (stripeUser) {
            await this.stripeUserDao.update(getId(userId), { remainingCredits: stripeUser.remainingCredits + 1 });
        }

        return result;
    }
}
