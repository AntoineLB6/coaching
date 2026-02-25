import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Appointement {
    @Prop({ required: true })
    startDate!: Date;

    @Prop({ required: true })
    endDate!: Date;

    @Prop({ required: true, default: 0 })
    nbParticipants!: number;

    @Prop({ type: Types.ObjectId, ref: 'Coach', required: true })
    coach!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'AppointementType', required: true })
    type!: Types.ObjectId;

    @Prop()
    googleEventId?: string;

    @Prop({ type: String, enum: ['active', 'cancelled'], default: 'active' })
    status!: string;
}

export type AppointementDocument = HydratedDocument<Appointement>;

export const AppointementSchema = SchemaFactory.createForClass(Appointement);
