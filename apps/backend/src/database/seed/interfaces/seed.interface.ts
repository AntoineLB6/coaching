/**
 * Interface pour tous les seeders
 * Chaque seeder doit implémenter cette interface
 */
export interface ISeeder {
    /**
     * Nom du seeder (pour le logging)
     */
    readonly name: string;

    /**
     * Dépendances - autres seeders qui doivent être exécutés avant celui-ci
     */
    readonly dependencies?: string[];

    /**
     * Exécute le seeder
     */
    seed(): Promise<void>;

    /**
     * Supprime les données créées par ce seeder
     */
    drop?(): Promise<void>;
}

/**
 * Options pour l'exécution des seeds
 */
export interface SeedOptions {
    /**
     * Si true, supprime toutes les données avant de seed
     */
    dropBeforeSeed?: boolean;

    /**
     * Liste des seeders à exécuter (si vide, tous les seeders sont exécutés)
     */
    seeders?: string[];

    /**
     * Si true, ignore les erreurs et continue
     */
    continueOnError?: boolean;
}

