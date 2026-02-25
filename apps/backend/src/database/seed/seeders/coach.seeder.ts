import { CoachDao } from '@backend-shared/models/coach/coach.dao';
import { Injectable, Logger } from '@nestjs/common';
import { ISeeder } from '../interfaces/seed.interface';

@Injectable()
export class CoachSeeder implements ISeeder {
    readonly name = 'CoachSeeder';
    readonly dependencies: string[] = [];

    private readonly logger = new Logger(CoachSeeder.name);

    constructor(private readonly coachDao: CoachDao) {}

    async seed(): Promise<void> {
        this.logger.log('🌱 Début du seeding des coaches...');

        try {
            const existing = await this.coachDao.getAll();
            if (existing.length > 0) {
                this.logger.log('⚠️  Coaches déjà existants, skip');
                return;
            }

            await this.coachDao.create({ firstName: 'Jamal', lastName: 'Barbosa' });
            this.logger.log('✅ 1 coach créé');
        } catch (error) {
            this.logger.error('❌ Erreur lors du seeding des coaches', error);
            throw error;
        }
    }

    async drop(): Promise<void> {
        const model = (this.coachDao as any).model;
        if (model?.deleteMany) {
            await model.deleteMany({});
            this.logger.log('✅ Coaches supprimés');
        }
    }
}
