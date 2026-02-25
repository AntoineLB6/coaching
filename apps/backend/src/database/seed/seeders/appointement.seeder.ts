import { AppointementDao } from '@backend-shared/models/appointement/appointement.dao';
import { AppointementTypeDao } from '@backend-shared/models/appointement-type/appointement-type.dao';
import { CoachDao } from '@backend-shared/models/coach/coach.dao';
import { getId } from '@shared/lib/get-id';
import { Injectable, Logger } from '@nestjs/common';
import { AppointementFactory } from '../factories/appointement.factory';
import { ISeeder } from '../interfaces/seed.interface';

@Injectable()
export class AppointementSeeder implements ISeeder {
    readonly name = 'AppointementSeeder';
    readonly dependencies = ['CoachSeeder', 'AppointementTypeSeeder'];

    private readonly logger = new Logger(AppointementSeeder.name);

    constructor(
        private readonly appointementDao: AppointementDao,
        private readonly appointementTypeDao: AppointementTypeDao,
        private readonly coachDao: CoachDao,
    ) {}

    async seed(): Promise<void> {
        this.logger.log('🌱 Début du seeding des rendez-vous...');

        try {
            const types = await this.appointementTypeDao.getAll();
            const coaches = await this.coachDao.getAll();

            if (types.length === 0 || coaches.length === 0) {
                this.logger.warn('⚠️  Types ou coaches manquants. Exécutez CoachSeeder et AppointementTypeSeeder.');
                return;
            }

            const typeId = getId(types[0]);
            const coachId = getId(coaches[0]);

            const upcomingAppointments = AppointementFactory.createUpcoming(15, typeId, coachId);
            for (const data of upcomingAppointments) {
                await this.appointementDao.create(data);
            }
            this.logger.log(`✅ ${upcomingAppointments.length} rendez-vous futurs créés`);

            const pastAppointments = AppointementFactory.createPast(10, typeId, coachId);
            for (const data of pastAppointments) {
                await this.appointementDao.create(data);
            }
            this.logger.log(`✅ ${pastAppointments.length} rendez-vous passés créés`);

            this.logger.log('✨ Seeding des rendez-vous terminé');
        } catch (error) {
            this.logger.error('❌ Erreur lors du seeding des rendez-vous', error);
            throw error;
        }
    }

    async drop(): Promise<void> {
        const model = (this.appointementDao as any).model;
        if (model?.deleteMany) {
            await model.deleteMany({});
            this.logger.log('✅ Rendez-vous supprimés');
        }
    }
}
