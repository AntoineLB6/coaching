import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseAPI } from './base.api';
import { AppointementParticipant } from '@shared/models/appointement/appointement-participant.model';
import { SprMongoId } from '@shared/types/mongo';

@Injectable({ providedIn: 'root' })
export class AppointementParticipantAPI extends BaseAPI {
    public getUserParticipations(): Observable<AppointementParticipant[]> {
        return this.get<AppointementParticipant[]>('appointement-participant');
    }

    public getByAppointement(appointementId: SprMongoId): Observable<AppointementParticipant[]> {
        return this.get<AppointementParticipant[]>(`appointement-participant/appointement/${appointementId}`);
    }

    public getByAppointementPublic(appointementId: SprMongoId): Observable<AppointementParticipant[]> {
        return this.get<AppointementParticipant[]>(`public/appointement-participant/appointement/${appointementId}`);
    }

    public getByAppointementAdmin(appointementId: SprMongoId): Observable<AppointementParticipant[]> {
        return this.get<AppointementParticipant[]>(`admin/appointement-participant/appointement/${appointementId}`);
    }

    public participate(appointementId: SprMongoId): Observable<AppointementParticipant> {
        return this.post<AppointementParticipant>(`appointement-participant/${appointementId}`, {});
    }

    public cancel(participationId: SprMongoId): Observable<void> {
        return this.delete<void>(`appointement-participant/${participationId}`);
    }
}
