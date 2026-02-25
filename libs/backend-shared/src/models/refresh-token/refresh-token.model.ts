import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'refreshtokens' })
export class RefreshToken {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user!: Types.ObjectId;

    @Prop({ required: true })
    hashedToken!: string;

    @Prop({ required: true })
    expiresAt!: Date;

    @Prop({ default: false })
    isRevoked!: boolean;

    @Prop()
    ip!: string;

    @Prop()
    userAgent!: string;
}

export type RefreshTokenDocument = HydratedDocument<RefreshToken>;

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);

