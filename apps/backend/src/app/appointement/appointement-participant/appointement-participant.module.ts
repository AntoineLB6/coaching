import { AppointementDao } from '@backend-shared/models/appointement/appointement.dao';
import { Appointement, AppointementSchema } from '@backend-shared/models/appointement/appointement.model';
import { AppointementParticipantDao } from '@backend-shared/models/appointement/appointement-participant.dao';
import { AppointementParticipant, AppointementParticipantSchema } from '@backend-shared/models/appointement/appointement-participant.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MailModule } from '../../mail/mail.module';
import { StripeModule } from '../../stripe/stripe.module';
import { AppointementParticipantAdminController } from './controllers/appointement-participant-admin.controller';
import { AppointementParticipantPublicController } from './controllers/appointement-participant-public.controller';
import { AppointementParticipantController } from './controllers/appointement-participant.controller';
import { AppointementParticipantService } from './services/appointement-participant.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: AppointementParticipant.name, schema: AppointementParticipantSchema },
            { name: Appointement.name, schema: AppointementSchema },
        ]),
        MailModule,
        StripeModule,
    ],
    controllers: [AppointementParticipantController, AppointementParticipantAdminController, AppointementParticipantPublicController],
    providers: [AppointementParticipantService, AppointementParticipantDao, AppointementDao],
})
export class AppointementParticipantModule {}
