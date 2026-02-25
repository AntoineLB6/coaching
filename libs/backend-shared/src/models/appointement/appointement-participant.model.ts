import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'appointementParticipants' })
export class AppointementParticipant {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Appointement', required: true })
    appointement!: Types.ObjectId;

    @Prop({ type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' })
    status!: string;
}

export type AppointementParticipantDocument = HydratedDocument<AppointementParticipant>;

export const AppointementParticipantSchema = SchemaFactory.createForClass(AppointementParticipant);
