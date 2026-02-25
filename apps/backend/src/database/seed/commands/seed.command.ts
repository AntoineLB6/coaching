#!/usr/bin/env node

/**
 * Commande CLI pour exécuter les seeds
 * 
 * Usage:
 *   ts-node seed.command.ts [options]
 * 
 * Options:
 *   --drop      Supprime toutes les données avant de seed
 *   --seeders   Liste des seeders à exécuter (séparés par des virgules)
 *   --continue  Continue même en cas d'erreur
 *   --drop-only Supprime uniquement les données sans seed
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app/app.module';
import { SeedOptions } from '../interfaces/seed.interface';
import { SeedService } from '../services/seed.service';

async function bootstrap() {
    const logger = new Logger('SeedCommand');

    console.log('dsadadasdasd')
    // Parser les arguments de ligne de commande
    const args = process.argv.slice(2);
    const options: SeedOptions & { dropOnly?: boolean } = {
        dropBeforeSeed: args.includes('--drop'),
        seeders: args.find(arg => arg.startsWith('--seeders='))?.split('=')[1]?.split(','),
        continueOnError: args.includes('--continue'),
        dropOnly: args.includes('--drop-only'),
    };

    try {
        logger.log('🔧 Initialisation de l\'application...');
        const app = await NestFactory.createApplicationContext(AppModule, {
            logger: ['log', 'error', 'warn'],
        });

        const seedService = app.get(SeedService);

        if (options.dropOnly) {
            // Mode suppression uniquement
            logger.log('🗑️  Mode suppression activé');
            await seedService.drop(options.seeders, options.continueOnError);
        } else {
            // Mode seed normal
            await seedService.seed(options);
        }

        await app.close();
        logger.log('✅ Commande terminée avec succès');
        process.exit(0);
    } catch (error) {
        logger.error('💥 Erreur fatale lors de l\'exécution de la commande', error);
        process.exit(1);
    }
}

bootstrap();

