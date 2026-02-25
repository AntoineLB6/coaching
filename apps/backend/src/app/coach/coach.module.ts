import { CoachDao } from '@backend-shared/models/coach/coach.dao';
import { Coach, CoachSchema } from '@backend-shared/models/coach/coach.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CoachAdminController } from './controllers/coach-admin.controller';
import { CoachPublicController } from './controllers/coach-public.controller';
import { CoachService } from './services/coach.service';

@Module({
    imports: [MongooseModule.forFeature([{ name: Coach.name, schema: CoachSchema }])],
    controllers: [CoachAdminController, CoachPublicController],
    providers: [CoachService, CoachDao],
    exports: [CoachService, CoachDao],
})
export class CoachModule {}
