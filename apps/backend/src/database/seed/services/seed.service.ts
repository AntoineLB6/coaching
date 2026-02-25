import { Injectable, Logger } from '@nestjs/common';
import { ISeeder, SeedOptions } from '../interfaces/seed.interface';
import { AppointementSeeder } from '../seeders/appointement.seeder';
import { AppointementTypeSeeder } from '../seeders/appointement-type.seeder';
import { CoachSeeder } from '../seeders/coach.seeder';
import { UserSeeder } from '../seeders/user.seeder';

/**
 * Service principal pour gérer l'exécution des seeds
 * Orchestre l'exécution de tous les seeders en respectant les dépendances
 */
@Injectable()
export class SeedService {
    private readonly logger = new Logger(SeedService.name);

    /**
     * Registre de tous les seeders disponibles
     */
    private readonly seeders: Map<string, ISeeder> = new Map();

    constructor(
        private readonly userSeeder: UserSeeder,
        private readonly appointementTypeSeeder: AppointementTypeSeeder,
        private readonly coachSeeder: CoachSeeder,
        private readonly appointementSeeder: AppointementSeeder,
    ) {
        this.registerSeeder(this.userSeeder);
        this.registerSeeder(this.appointementTypeSeeder);
        this.registerSeeder(this.coachSeeder);
        this.registerSeeder(this.appointementSeeder);
    }

    /**
     * Enregistre un seeder
     */
    private registerSeeder(seeder: ISeeder): void {
        this.seeders.set(seeder.name, seeder);
    }

    /**
     * Résout l'ordre d'exécution des seeders en fonction des dépendances
     * Utilise un algorithme de tri topologique
     */
    private resolveExecutionOrder(seedersToRun: string[] = []): ISeeder[] {
        const seedersList = seedersToRun.length > 0
            ? seedersToRun.map(name => this.seeders.get(name)).filter((s): s is ISeeder => s !== undefined)
            : Array.from(this.seeders.values());

        const executed = new Set<string>();
        const result: ISeeder[] = [];

        const execute = (seeder: ISeeder) => {
            if (executed.has(seeder.name)) {
                return;
            }

            // Exécuter les dépendances d'abord
            if (seeder.dependencies) {
                for (const depName of seeder.dependencies) {
                    const dep = this.seeders.get(depName);
                    if (dep && !executed.has(depName)) {
                        execute(dep);
                    }
                }
            }

            executed.add(seeder.name);
            result.push(seeder);
        };

        for (const seeder of seedersList) {
            execute(seeder);
        }

        return result;
    }

    /**
     * Exécute tous les seeders ou une liste spécifique
     */
    async seed(options: SeedOptions = {}): Promise<void> {
        const { dropBeforeSeed = false, seeders = [], continueOnError = false } = options;

        this.logger.log('🚀 Début du processus de seeding...');

        try {
            // Supprimer les données si demandé
            if (dropBeforeSeed) {
                this.logger.warn('⚠️  Suppression des données existantes...');
                await this.drop(seeders.length > 0 ? seeders : undefined, continueOnError);
            }

            // Résoudre l'ordre d'exécution
            const seedersToExecute = this.resolveExecutionOrder(seeders.length > 0 ? seeders : undefined);

            this.logger.log(`📋 ${seedersToExecute.length} seeder(s) à exécuter`);

            // Exécuter chaque seeder dans l'ordre
            for (const seeder of seedersToExecute) {
                try {
                    this.logger.log(`\n📦 Exécution de ${seeder.name}...`);
                    await seeder.seed();
                    this.logger.log(`✅ ${seeder.name} terminé avec succès\n`);
                } catch (error) {
                    this.logger.error(`❌ Erreur lors de l'exécution de ${seeder.name}`, error);
                    if (!continueOnError) {
                        throw error;
                    }
                }
            }

            this.logger.log('✨ Processus de seeding terminé avec succès !');
        } catch (error) {
            this.logger.error('💥 Échec du processus de seeding', error);
            throw error;
        }
    }

    /**
     * Supprime toutes les données créées par les seeders
     */
    async drop(seedersToDrop?: string[], continueOnError = false): Promise<void> {
        this.logger.log('🗑️  Début de la suppression des données...');

        try {
            // Inverser l'ordre pour supprimer dans l'ordre inverse des dépendances
            const seedersList = seedersToDrop
                ? seedersToDrop.map(name => this.seeders.get(name)).filter((s): s is ISeeder => s !== undefined)
                : Array.from(this.seeders.values());

            // Inverser l'ordre pour supprimer les dépendants en premier
            const reversedOrder = this.resolveExecutionOrder(seedersToDrop).reverse();

            for (const seeder of reversedOrder) {
                if (seeder.drop) {
                    try {
                        this.logger.log(`🗑️  Suppression des données de ${seeder.name}...`);
                        await seeder.drop();
                        this.logger.log(`✅ ${seeder.name} supprimé\n`);
                    } catch (error) {
                        this.logger.error(`❌ Erreur lors de la suppression de ${seeder.name}`, error);
                        if (!continueOnError) {
                            throw error;
                        }
                    }
                }
            }

            this.logger.log('✨ Suppression terminée !');
        } catch (error) {
            this.logger.error('💥 Échec de la suppression', error);
            throw error;
        }
    }

    /**
     * Liste tous les seeders disponibles
     */
    listSeeders(): string[] {
        return Array.from(this.seeders.keys());
    }
}

