import { AppointementDao } from '@backend-shared/models/appointement/appointement.dao';
import { Appointement, AppointementSchema } from '@backend-shared/models/appointement/appointement.model';
import { AppointementTypeDao } from '@backend-shared/models/appointement-type/appointement-type.dao';
import { AppointementType, AppointementTypeSchema } from '@backend-shared/models/appointement-type/appointement-type.model';
import { CoachDao } from '@backend-shared/models/coach/coach.dao';
import { Coach, CoachSchema } from '@backend-shared/models/coach/coach.model';
import { UserDao } from '@backend-shared/models/user/user.dao';
import { User, UserSchema } from '@backend-shared/models/user/user.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppointementSeeder } from './seeders/appointement.seeder';
import { AppointementTypeSeeder } from './seeders/appointement-type.seeder';
import { CoachSeeder } from './seeders/coach.seeder';
import { UserSeeder } from './seeders/user.seeder';
import { SeedService } from './services/seed.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: Appointement.name, schema: AppointementSchema },
            { name: AppointementType.name, schema: AppointementTypeSchema },
            { name: Coach.name, schema: CoachSchema },
        ]),
    ],
    providers: [
        UserDao,
        AppointementDao,
        AppointementTypeDao,
        CoachDao,
        UserSeeder,
        AppointementTypeSeeder,
        CoachSeeder,
        AppointementSeeder,
        SeedService,
    ],
    exports: [SeedService],
})
export class SeedModule {}
