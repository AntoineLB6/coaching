import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { File as FileDomain } from '@shared/models/file/file.model';
import { Model } from 'mongoose';
import { GenericDao } from '../generic.dao';
import { File, FileDocument } from './file.model';

@Injectable()
export class FileDao extends GenericDao<FileDocument, FileDomain> {
    constructor(
        @InjectModel(File.name)
        private readonly fileModel: Model<FileDocument>
    ) {
        super(fileModel, FileDomain);
    }
}
