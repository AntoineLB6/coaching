import { Injectable } from '@angular/core';
import { plainToInstance } from 'class-transformer';
import { Appointement } from '@shared/models/appointement/appointement.model';
import { AppointementMap } from '@shared/types/appointement';
import { Observable, map } from 'rxjs';
import { BaseAPI } from './base.api';
import { SprMongoId } from '@shared/types/mongo';

@Injectable({ providedIn: 'root' })
export class AppointementAPI extends BaseAPI {
    public getRemainingAppointements(date: string): Observable<AppointementMap> {
        return this.get<AppointementMap>(`public/appointement/remaining/${date}`);
    }

    public getById(id: SprMongoId): Observable<Appointement> {
        return this.get<unknown>(`admin/appointement/${id}`).pipe(
            map((data) => plainToInstance(Appointement, data)),
        );
    }

    /** Annule un RDV (admin) : envoie un mail à tous les participants et passe le statut à annulé. */
    public cancelByAdmin(id: SprMongoId): Observable<Appointement> {
        return this.patch<Appointement>(`admin/appointement/${id}/cancel`, {});
    }
}
