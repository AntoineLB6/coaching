import { BadRequestException } from '@nestjs/common';
import { castMongoIdsInPayload } from '@shared/lib/cast-mongo-ids';
import { toObjectId } from '@shared/lib/to-object-id';
import { SprMongoId } from '@shared/types/mongo';
import { Document, FilterQuery, Model, PopulateOptions, Types, UpdateQuery } from 'mongoose';
import { transformObjectIdsToStrings } from '../utils/lean-transform.util';
import { QueryProfiles } from './query-profile.interface';

/**
 * Type utilitaire qui permet d'accepter ObjectId, SprMongoId ou un document peuplé (ex. File) pour les champs de référence.
 * Les refs peuplées (objets avec _id) sont réduites à leur _id par castMongoIdsInPayload avant envoi à Mongoose.
 */
type FlexibleMongoId<T> = T extends Types.ObjectId ? Types.ObjectId | SprMongoId | object : T;
type CreatePayload<T> = {
    [K in keyof T]?: FlexibleMongoId<T[K]>;
};

export class GenericDao<TDocument extends Document, TDomain> {
    /**
     * Profiles de requête unifiés (select + populate).
     * Chaque DAO enfant doit override cette propriété pour définir ses profils.
     *
     * @example
     * ```typescript
     * override queryProfiles: QueryProfiles = {
     *   minimal: {
     *     select: 'isActive type',
     *   },
     *   withUser: {
     *     select: 'isActive type customerId',
     *     populate: [{ path: 'user', select: 'id email firstName lastName' }],
     *   },
     *   full: {
     *     populate: [{ path: 'user' }, { path: 'subscription' }],
     *   },
     * };
     * ```
     */
    protected queryProfiles: QueryProfiles = {};

    constructor(private readonly model: Model<TDocument>, private readonly DomainClass: new (data: unknown) => TDomain) {}

    private toDomain(doc: unknown): TDomain {
        if (!doc) return null as unknown as TDomain;
        return new this.DomainClass(doc);
    }

    /**
     * Applique les options de requête (select et populate) selon le profil ou les paramètres fournis.
     *
     * Priorité:
     * 1. Paramètres explicites (populate, select)
     * 2. Profil de requête unifié (queryProfile)
     */
    private applyQueryOptions(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        query: any,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ): any {
        // Si un profil de requête unifié est fourni, l'utiliser
        if (options?.queryProfile && this.queryProfiles[options.queryProfile]) {
            const profile = this.queryProfiles[options.queryProfile];
            if (profile.select) {
                query = query.select(profile.select);
            }
            if (profile.populate && profile.populate.length > 0) {
                query = query.populate(profile.populate);
            }
            return query;
        }

        // Sinon, utiliser les paramètres explicites
        if (options?.select) {
            query = query.select(options.select);
        }

        if (options?.populate) {
            const pop = typeof options.populate === 'string' ? [options.populate] : options.populate;
            return query.populate(pop);
        }

        return query;
    }

    /**
     * Crée un nouveau document et le retourne avec les options de requête appliquées.
     *
     * @param doc - Données du document à créer
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Le document créé avec les relations peuplées si demandé
     *
     * @example
     * ```typescript
     * // Utiliser un profil
     * await dao.create(data, { queryProfile: 'withUser' });
     *
     * // Ou des options explicites
     * await dao.create(data, { populate: 'user', select: 'name email' });
     * ```
     */
    async create(
        doc: CreatePayload<TDocument>,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain> {
        const payload = castMongoIdsInPayload(doc) as Partial<TDocument>;
        const created = await this.model.create(payload);
        let query = this.model.findById(created._id);
        query = this.applyQueryOptions(query, options);
        const populated = await query.lean().exec();
        return this.toDomain(populated);
    }

    /**
     * Récupère tous les documents correspondant au filtre.
     *
     * @param filter - Filtre de recherche Mongoose
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Tableau des documents trouvés
     *
     * @example
     * ```typescript
     * // Utiliser un profil
     * await dao.getAll({}, { queryProfile: 'minimal' });
     *
     * // Ou des options explicites
     * await dao.getAll({ active: true }, { populate: 'user' });
     * ```
     */
    async getAll(
        filter: FilterQuery<TDocument> = {},
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain[]> {
        const f = castMongoIdsInPayload(filter) as FilterQuery<TDocument>;
        let query = this.model.find(f);
        query = this.applyQueryOptions(query, options);
        const docs = transformObjectIdsToStrings(await query.lean()) as unknown[];
        return docs.map(d => this.toDomain(d));
    }

    /**
     * Récupère un seul document correspondant au filtre.
     *
     * @param filter - Filtre de recherche Mongoose
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Le document trouvé ou null
     *
     * @example
     * ```typescript
     * await dao.getOne({ email: 'user@example.com' }, { queryProfile: 'withUser' });
     * ```
     */
    async getOne(
        filter: FilterQuery<TDocument>,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain | null> {
        const f = castMongoIdsInPayload(filter) as FilterQuery<TDocument>;
        let query = this.model.findOne(f);
        query = this.applyQueryOptions(query, options);
        const doc = transformObjectIdsToStrings(await query.lean());
        return this.toDomain(doc);
    }

    /**
     * Récupère un document par son ID.
     *
     * @param id - ID du document
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Le document trouvé ou null
     *
     * @example
     * ```typescript
     * await dao.getById(userId, { queryProfile: 'full' });
     * ```
     */
    async getById(
        id: SprMongoId,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain | null> {
        if (!id) throw new BadRequestException('Un id est requis pour getById.');
        const uid = toObjectId(id);
        if (!uid) throw new BadRequestException('Id MongoDB invalide pour getById.');
        let query = this.model.findById(uid);
        query = this.applyQueryOptions(query, options);
        const doc = transformObjectIdsToStrings(await query.lean());
        return this.toDomain(doc);
    }

    /**
     * Met à jour un document par son ID.
     *
     * @param id - ID du document à mettre à jour
     * @param update - Données de mise à jour
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Le document mis à jour ou null
     *
     * @example
     * ```typescript
     * await dao.update(userId, { name: 'New Name' }, { queryProfile: 'withUser' });
     * ```
     */
    async update(
        id: SprMongoId,
        update: UpdateQuery<TDocument>,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain | null> {
        if (!id) throw new BadRequestException('Un id est requis pour update.');
        const uid = toObjectId(id);
        if (!uid) throw new BadRequestException('Id MongoDB invalide pour update.');
        const payload = castMongoIdsInPayload(update) as UpdateQuery<TDocument>;
        let query = this.model.findByIdAndUpdate(uid, payload, { new: true });
        query = this.applyQueryOptions(query, options);
        const doc = transformObjectIdsToStrings(await query.lean());
        return this.toDomain(doc);
    }

    /**
     * Met à jour plusieurs documents correspondant au filtre.
     *
     * @param filter - Filtre de recherche Mongoose
     * @param update - Données de mise à jour
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Tableau des documents mis à jour
     *
     * @example
     * ```typescript
     * await dao.updateMany({ active: false }, { active: true }, { queryProfile: 'minimal' });
     * ```
     */
    async updateMany(
        filter: FilterQuery<TDocument>,
        update: UpdateQuery<TDocument>,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain[]> {
        if (!filter || Object.keys(filter).length === 0) {
            throw new BadRequestException('Un filtre est requis pour updateMany.');
        }
        const f = castMongoIdsInPayload(filter) as FilterQuery<TDocument>;
        const payload = castMongoIdsInPayload(update) as UpdateQuery<TDocument>;
        await this.model.updateMany(f, payload);
        return this.getAll(f, options);
    }

    /**
     * Supprime un document par son ID.
     *
     * @param id - ID du document à supprimer
     * @param options - Options de requête (populate, select, ou queryProfile)
     * @returns Le document supprimé ou null
     *
     * @example
     * ```typescript
     * await dao.delete(userId, { queryProfile: 'minimal' });
     * ```
     */
    async delete(
        id: SprMongoId,
        options?: {
            populate?: string | PopulateOptions | (string | PopulateOptions)[];
            select?: string;
            queryProfile?: string;
        },
    ): Promise<TDomain | null> {
        if (!id) throw new BadRequestException('Un id est requis pour delete.');
        const uid = toObjectId(id);
        if (!uid) throw new BadRequestException('Id MongoDB invalide pour delete.');
        let query = this.model.findByIdAndDelete(uid);
        query = this.applyQueryOptions(query, options);
        const doc = transformObjectIdsToStrings(await query.lean());
        return this.toDomain(doc);
    }
}
