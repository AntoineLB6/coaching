import { SprMongoId } from '@shared/types/mongo';
import { addDays, addMinutes, setHours, setMinutes, startOfDay } from 'date-fns';

/**
 * Factory pour générer des données de rendez-vous réalistes
 */
export class AppointementFactory {
    private static readonly APPOINTMENT_HOURS = [9, 10, 11, 14, 15, 16, 17];
    private static readonly DURATIONS = [30, 60, 90];

    static generateStartDate(baseDate: Date = new Date(), daysOffset = 0): Date {
        const targetDate = addDays(startOfDay(baseDate), daysOffset);
        const hour = this.APPOINTMENT_HOURS[Math.floor(Math.random() * this.APPOINTMENT_HOURS.length)];
        const minute = Math.random() > 0.5 ? 0 : 30;
        return setMinutes(setHours(targetDate, hour), minute);
    }

    static generateEndDate(startDate: Date): Date {
        const duration = this.DURATIONS[Math.floor(Math.random() * this.DURATIONS.length)];
        return addMinutes(startDate, duration);
    }

    static create(overrides: Partial<{
        startDate: Date;
        endDate: Date;
        type: SprMongoId;
        coach: SprMongoId;
        nbParticipants: number;
    }> & { type: SprMongoId; coach: SprMongoId }): {
        startDate: Date;
        endDate: Date;
        type: SprMongoId;
        coach: SprMongoId;
        nbParticipants: number;
    } {
        const startDate = overrides.startDate || this.generateStartDate();
        const endDate = overrides.endDate || this.generateEndDate(startDate);
        return {
            startDate,
            endDate,
            type: overrides.type,
            coach: overrides.coach,
            nbParticipants: overrides.nbParticipants ?? 6,
        };
    }

    static createMany(
        count: number,
        typeId: SprMongoId,
        coachId: SprMongoId,
        baseDate: Date = new Date(),
        daysRange = [0, 30] as [number, number]
    ): Array<{ startDate: Date; endDate: Date; type: SprMongoId; coach: SprMongoId; nbParticipants: number }> {
        const appointments = [];
        for (let i = 0; i < count; i++) {
            const dayOffset = Math.floor(Math.random() * (daysRange[1] - daysRange[0] + 1)) + daysRange[0];
            const startDate = this.generateStartDate(baseDate, dayOffset);
            appointments.push(this.create({
                startDate,
                endDate: this.generateEndDate(startDate),
                type: typeId,
                coach: coachId,
            }));
        }
        return appointments.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    }

    static createUpcoming(count: number, typeId: SprMongoId, coachId: SprMongoId, baseDate?: Date) {
        return this.createMany(count, typeId, coachId, baseDate ?? new Date(), [1, 30]);
    }

    static createPast(count: number, typeId: SprMongoId, coachId: SprMongoId, baseDate?: Date) {
        return this.createMany(count, typeId, coachId, baseDate ?? new Date(), [-30, -1]);
    }
}
