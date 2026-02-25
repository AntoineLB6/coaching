import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true, collection: 'files' })
export class File {
    @Prop({ required: true })
    originalName!: string;

    @Prop({ required: true })
    filename!: string;

    @Prop({ required: true })
    mimetype!: string;

    @Prop({ required: true })
    path!: string;

    @Prop()
    size!: number;
}

export type FileDocument = HydratedDocument<File>;

export const FileSchema = SchemaFactory.createForClass(File);

