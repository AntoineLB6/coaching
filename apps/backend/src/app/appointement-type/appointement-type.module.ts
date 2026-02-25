import { AppointementTypeDao } from '@backend-shared/models/appointement-type/appointement-type.dao';
import { AppointementType, AppointementTypeSchema } from '@backend-shared/models/appointement-type/appointement-type.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppointementTypeAdminController } from './controllers/appointement-type-admin.controller';
import { AppointementTypePublicController } from './controllers/appointement-type-public.controller';
import { AppointementTypeService } from './services/appointement-type.service';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: AppointementType.name, schema: AppointementTypeSchema }]),
    ],
    controllers: [AppointementTypeAdminController, AppointementTypePublicController],
    providers: [AppointementTypeService, AppointementTypeDao],
    exports: [AppointementTypeService, AppointementTypeDao],
})
export class AppointementTypeModule {}
