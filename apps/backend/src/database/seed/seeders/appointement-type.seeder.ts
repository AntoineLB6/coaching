import { AppointementTypeDao } from '@backend-shared/models/appointement-type/appointement-type.dao';
import { Injectable, Logger } from '@nestjs/common';
import { ISeeder } from '../interfaces/seed.interface';

const DEFAULT_TYPES = [
    'Reformer Classic',
    'Reformer Dynamic',
    'Reformer Stretching',
    'Reformer Strong',
    'Sweat Reformer',
    'Coaching Privé',
];

@Injectable()
export class AppointementTypeSeeder implements ISeeder {
    readonly name = 'AppointementTypeSeeder';
    readonly dependencies: string[] = [];

    private readonly logger = new Logger(AppointementTypeSeeder.name);

    constructor(private readonly appointementTypeDao: AppointementTypeDao) {}

    async seed(): Promise<void> {
        this.logger.log('🌱 Début du seeding des types d\'activité...');

        try {
            const existing = await this.appointementTypeDao.getAll();
            if (existing.length > 0) {
                this.logger.log('⚠️  Types déjà existants, skip');
                return;
            }

            for (const name of DEFAULT_TYPES) {
                await this.appointementTypeDao.create({ name });
            }

            this.logger.log(`✅ ${DEFAULT_TYPES.length} types d'activité créés`);
        } catch (error) {
            this.logger.error('❌ Erreur lors du seeding des types', error);
            throw error;
        }
    }

    async drop(): Promise<void> {
        const model = (this.appointementTypeDao as any).model;
        if (model?.deleteMany) {
            await model.deleteMany({});
            this.logger.log('✅ Types d\'activité supprimés');
        }
    }
}
