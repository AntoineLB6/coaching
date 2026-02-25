import { UserDao } from '@backend-shared/models/user/user.dao';
import { Injectable, Logger } from '@nestjs/common';
import { UserFactory } from '../factories/user.factory';
import { ISeeder } from '../interfaces/seed.interface';

/**
 * Seeder pour les utilisateurs
 */
@Injectable()
export class UserSeeder implements ISeeder {
    readonly name = 'UserSeeder';
    readonly dependencies: string[] = [];

    private readonly logger = new Logger(UserSeeder.name);

    constructor(private readonly userDao: UserDao) {}

    async seed(): Promise<void> {
        this.logger.log('🌱 Début du seeding des utilisateurs...');

        try {
            // Créer les utilisateurs système
            const adminUser = await UserFactory.createAdmin();
            const superAdminUser = await UserFactory.createSuperAdmin();
            const testUser = await UserFactory.createTestUser();

            // Vérifier si les utilisateurs système existent déjà
            const existingAdmin = await this.userDao.getOne({ email: adminUser.email });
            const existingSuperAdmin = await this.userDao.getOne({ email: superAdminUser.email });
            const existingTestUser = await this.userDao.getOne({ email: testUser.email });

            if (!existingAdmin) {
                await this.userDao.create(adminUser);
                this.logger.log(`✅ Utilisateur admin créé: ${adminUser.email}`);
            } else {
                this.logger.warn(`⚠️  Utilisateur admin existe déjà: ${adminUser.email}`);
            }

            if (!existingSuperAdmin) {
                await this.userDao.create(superAdminUser);
                this.logger.log(`✅ Utilisateur superadmin créé: ${superAdminUser.email}`);
            } else {
                this.logger.warn(`⚠️  Utilisateur superadmin existe déjà: ${superAdminUser.email}`);
            }

            if (!existingTestUser) {
                await this.userDao.create(testUser);
                this.logger.log(`✅ Utilisateur test créé: ${testUser.email}`);
            } else {
                this.logger.warn(`⚠️  Utilisateur test existe déjà: ${testUser.email}`);
            }

            // Créer des utilisateurs aléatoires
            const randomUsersCount = 20;
            const randomUsers = await UserFactory.createMany(randomUsersCount);

            let createdCount = 0;
            let skippedCount = 0;

            for (const userData of randomUsers) {
                const existingUser = await this.userDao.getOne({ email: userData.email });
                if (!existingUser) {
                    await this.userDao.create(userData);
                    createdCount++;
                } else {
                    skippedCount++;
                }
            }

            this.logger.log(`✅ ${createdCount} utilisateurs aléatoires créés`);
            if (skippedCount > 0) {
                this.logger.warn(`⚠️  ${skippedCount} utilisateurs déjà existants ignorés`);
            }

            this.logger.log('✨ Seeding des utilisateurs terminé avec succès');
        } catch (error) {
            this.logger.error('❌ Erreur lors du seeding des utilisateurs', error);
            throw error;
        }
    }

    async drop(): Promise<void> {
        this.logger.log('🗑️  Suppression des utilisateurs...');

        try {
            // Accéder au model via le DAO (hack temporaire - idéalement il faudrait exposer le model)
            const model = (this.userDao as any).model;
            
            if (model && typeof model.deleteMany === 'function') {
                // Ne pas supprimer les utilisateurs système en production
                if (process.env.NODE_ENV === 'production') {
                    this.logger.warn('⚠️  Mode production détecté - suppression des utilisateurs système désactivée');
                    await model.deleteMany({ email: { $nin: ['admin@example.com', 'superadmin@example.com', 'test@example.com'] } });
                } else {
                    await model.deleteMany({});
                }
                this.logger.log('✅ Utilisateurs supprimés');
            } else {
                this.logger.warn('⚠️  Méthode deleteMany non disponible');
            }
        } catch (error) {
            this.logger.error('❌ Erreur lors de la suppression des utilisateurs', error);
            throw error;
        }
    }
}

