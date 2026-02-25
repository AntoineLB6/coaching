import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class Coach {
    @Prop({ required: true })
    firstName!: string;

    @Prop({ required: true })
    lastName!: string;
}

export type CoachDocument = HydratedDocument<Coach>;

export const CoachSchema = SchemaFactory.createForClass(Coach);

