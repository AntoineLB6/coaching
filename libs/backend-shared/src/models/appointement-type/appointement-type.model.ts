import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class AppointementType {
    @Prop({ required: true })
    name!: string;
}

export type AppointementTypeDocument = HydratedDocument<AppointementType>;

export const AppointementTypeSchema = SchemaFactory.createForClass(AppointementType);
