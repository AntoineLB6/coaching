import { PopulateOptions } from 'mongoose';

/**
 * Configuration d'un profil de requête unifié.
 * Permet de définir à la fois les champs à sélectionner et les relations à populer.
 */
export interface QueryProfile {
    /**
     * Champs à sélectionner (syntaxe Mongoose select).
     * Exemple: 'isActive type' ou '-password -__v'
     * Si non défini, tous les champs sont retournés.
     */
    select?: string;

    /**
     * Relations à populer.
     * Peut être un tableau de chemins (string) ou d'options de populate (PopulateOptions).
     * Si non défini, aucune relation n'est peuplée.
     */
    populate?: (string | PopulateOptions)[];
}

/**
 * Dictionnaire de profils de requête nommés.
 * Chaque DAO peut définir ses propres profils selon ses besoins.
 */
export type QueryProfiles = Record<string, QueryProfile>;
