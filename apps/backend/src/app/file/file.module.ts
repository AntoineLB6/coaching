import { FileDao } from '@backend-shared/models/file/file.dao';
import { File, FileSchema } from '@backend-shared/models/file/file.model';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileService } from './services/file.service';

@Module({
    imports: [MongooseModule.forFeature([{ name: File.name, schema: FileSchema }])],
    providers: [FileService, FileDao],
    exports: [FileService],
})
export class FileModule {}
