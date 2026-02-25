import { AppointementDao } from '@backend-shared/models/appointement/appointement.dao';
import { Appointement, AppointementSchema } from '@backend-shared/models/appointement/appointement.model';
import { AppointementParticipant, AppointementParticipantSchema } from '@backend-shared/models/appointement/appointement-participant.model';
import { AppointementParticipantDao } from '@backend-shared/models/appointement/appointement-participant.dao';
import { AppointementType, AppointementTypeSchema } from '@backend-shared/models/appointement-type/appointement-type.model';
import { Coach, CoachSchema } from '@backend-shared/models/coach/coach.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GoogleCalendarModule } from '../../google-calendar/google-calendar.module';
import { MailModule } from '../../mail/mail.module';
import { AppointementAdminController } from './controllers/appointement-admin.controller';
import { AppointementPublicController } from './controllers/appointement-public.controller';
import { AppointementController } from './controllers/appointement.controller';
import { AppointementService } from './services/appointement.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Appointement.name, schema: AppointementSchema },
            { name: Coach.name, schema: CoachSchema },
            { name: AppointementType.name, schema: AppointementTypeSchema },
            { name: AppointementParticipant.name, schema: AppointementParticipantSchema },
        ]),
        MailModule,
        GoogleCalendarModule,
    ],
    controllers: [AppointementController, AppointementPublicController, AppointementAdminController],
    providers: [AppointementService, AppointementDao, AppointementParticipantDao],
})
export class AppointementModule {}
