import { UserDao } from '@backend-shared/models/user/user.dao';
import { User, UserSchema } from '@backend-shared/models/user/user.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileModule } from '../file/file.module';
import { StripeModule } from '../stripe/stripe.module';
import { UserAdminController } from './controllers/user-admin.controller';
import { UserPublicController } from './controllers/user-public.controller';
import { UserController } from './controllers/user.controller';
import { UserService } from './services/user.service';

@Module({
    imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]), FileModule, StripeModule],
    controllers: [UserController, UserAdminController, UserPublicController],
    providers: [UserService, UserDao],
    exports: [UserService, UserDao],
})
export class UserModule {}
