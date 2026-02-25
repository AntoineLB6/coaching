import { AppointementDao } from '@backend-shared/models/appointement/appointement.dao';
import { AppointementParticipantDao } from '@backend-shared/models/appointement/appointement-participant.dao';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { getId } from '@shared/lib/get-id';
import { Appointement } from '@shared/models/appointement/appointement.model';
import { SprMongoId } from '@shared/types/mongo';
import { addWeeks, endOfDay, format, isAfter } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FilterQuery } from 'mongoose';
import { MailTemplateService } from '../../../mail/services/mail-template.service';
import { GoogleCalendarService } from '../../../google-calendar/services/google-calendar.service';
import { CreateAppointementDto } from '../dto/create-appointement.dto';
import { UpdateAppointementDto } from '../dto/update-appointement.dto';

@Injectable()
export class AppointementService {
    constructor(
        private readonly appointementDao: AppointementDao,
        private readonly googleCalendarService: GoogleCalendarService,
        private readonly appointementParticipantDao: AppointementParticipantDao,
        private readonly mailTemplateService: MailTemplateService,
    ) {}

    getAll(filter?: FilterQuery<Appointement>): Promise<Appointement[]> | void {
        return this.appointementDao.getAll(filter, { queryProfile: 'withCoach' });
    }

    async getById(id: SprMongoId): Promise<Appointement> {
        const appointement = await this.appointementDao.getById(id, { queryProfile: 'withCoach' });
        if (!appointement) throw new NotFoundException('Rendez-vous non trouvé');
        return appointement;
    }

    async create(dto: CreateAppointementDto): Promise<Appointement | Appointement[]> {
        const repeatUntil = dto.repeatUntil ? new Date(dto.repeatUntil) : null;

        if (repeatUntil && isAfter(dto.startDate, endOfDay(repeatUntil))) {
            throw new ConflictException('La date "répéter jusqu\'au" doit être après la date de début.');
        }

        if (!repeatUntil) {
            return this.createOne(dto);
        }

        const created: Appointement[] = [];
        let currentStart = new Date(dto.startDate);
        const durationMs = dto.endDate.getTime() - dto.startDate.getTime();
        const repeatUntilEnd = endOfDay(repeatUntil);

        while (!isAfter(currentStart, repeatUntilEnd)) {
            const currentEnd = new Date(currentStart.getTime() + durationMs);
            await this.ensureNoOverlap(currentStart, currentEnd);

            const one = await this.appointementDao.create({
                ...dto,
                startDate: currentStart,
                endDate: currentEnd,
            });

            const googleEvent = await this.googleCalendarService.createEvent(
                'Rendez-vous',
                one.startDate,
                one.endDate,
                `Nb participants : ${one.nbParticipants}`,
            );

            if (googleEvent) {
                await this.appointementDao.update(getId(one), { googleEventId: googleEvent.id });
            }

            created.push(one);
            currentStart = addWeeks(currentStart, 1);
        }

        return created;
    }

    private async createOne(dto: Omit<CreateAppointementDto, 'repeatUntil'>): Promise<Appointement> {
        await this.ensureNoOverlap(dto.startDate, dto.endDate);

        const appointement = await this.appointementDao.create(dto);

        const googleEvent = await this.googleCalendarService.createEvent(
            'Rendez-vous',
            appointement.startDate,
            appointement.endDate,
            `Nb participants : ${appointement.nbParticipants}`,
        );

        if (googleEvent) {
            await this.appointementDao.update(getId(appointement), { googleEventId: googleEvent.id });
        }

        return appointement;
    }

    async update(id: SprMongoId, dto: UpdateAppointementDto): Promise<Appointement> {
        const current = await this.getById(id);

        const nextStart = dto.startDate ?? current.startDate;
        const nextEnd = dto.endDate ?? current.endDate;

        await this.ensureNoOverlap(nextStart, nextEnd, id);

        const updated = await this.appointementDao.update(id, dto);
        if (!updated) throw new NotFoundException('Rendez-vous non trouvé');

        if (current.googleEventId) {
            await this.googleCalendarService.updateEvent(
                current.googleEventId,
                'Rendez-vous',
                nextStart,
                nextEnd,
                `Nb participants : ${updated.nbParticipants}`,
            );
        }

        return updated;
    }

    async delete(id: SprMongoId): Promise<Appointement> {
        const current = await this.getById(id);

        const result = await this.appointementDao.delete(id);
        if (!result) throw new NotFoundException('RDV non trouvé');

        if (current.googleEventId) {
            await this.googleCalendarService.deleteEvent(current.googleEventId);
        }

        return result;
    }

    /** Annule un RDV (admin) : status → cancelled, envoi email à tous les participants confirmés. */
    async cancelByAdmin(id: SprMongoId): Promise<Appointement> {
        const appointement = await this.getById(id);
        const status = (appointement as { status?: string }).status;
        if (status === 'cancelled') throw new ConflictException('Ce rendez-vous est déjà annulé.');

        const participants = await this.appointementParticipantDao.getAll(
            { appointement: id, $or: [{ status: 'confirmed' }, { status: { $exists: false } }] },
            { populate: [{ path: 'user', select: 'email firstName' }] },
        );

        const typeName = typeof appointement.type === 'object' && appointement.type !== null && 'name' in appointement.type
            ? (appointement.type as { name: string }).name
            : 'Cours';
        const dateStr = format(new Date(appointement.startDate), 'EEEE d MMMM yyyy', { locale: fr });
        const timeStr = format(new Date(appointement.startDate), 'HH:mm');

        for (const p of participants) {
            const user = (p as { user?: { email?: string; firstName?: string } }).user;
            if (user?.email) {
                try {
                    await this.mailTemplateService.sendTemplate('appointementCancelled', user.email, {
                        firstName: user.firstName ?? 'Participant',
                        date: dateStr,
                        time: timeStr,
                        typeName,
                    });
                } catch {
                    // log but don't fail the cancel
                }
            }
        }

        const updated = await this.appointementDao.update(id, { status: 'cancelled' } as Partial<Appointement>);
        if (!updated) throw new NotFoundException('Rendez-vous non trouvé');
        return updated;
    }

    private async ensureNoOverlap(start: Date, end: Date, excludeId?: SprMongoId): Promise<void> {
        const filter: Record<string, unknown> = {
            startDate: { $lt: end },
            endDate: { $gt: start },
        };
        if (excludeId) filter._id = { $ne: excludeId };

        const overlapping = await this.appointementDao.getOne(filter);
        if (overlapping) throw new ConflictException("Un autre rendez-vous chevauche l'intervalle demandé.");
    }
}
