import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum Roles {
    User = 'user',
    Admin = 'admin',
    Superadmin = 'superadmin',
}

@Schema({ timestamps: true, collection: 'users' })
export class User {
    @Prop()
    firstName!: string;

    @Prop()
    lastName!: string;

    @Prop({ required: true, unique: true })
    email!: string;

    @Prop({ required: true })
    password!: string;

    @Prop({
        required: true,
        enum: Object.values(Roles),
        type: String,
    })
    role!: Roles;

    @Prop({ type: Types.ObjectId, ref: 'File' })
    picture?: Types.ObjectId;
}

export type UserDocument = HydratedDocument<User>;

export const UserSchema = SchemaFactory.createForClass(User);

